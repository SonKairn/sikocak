import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ConflictError, NotFoundError } from '@/lib/errors';
import { extendExpiry, extendExpiry as _extendExpiry, isExpired } from '@/lib/order-machine';
import type { Order, OrderStatusEvent, Publication } from '@/lib/types';
import { buildSeedSeedlings } from '../seed-data';
import {
  DELETE_FIELD,
  SERVER_TIME,
  type CollectionMap,
  type CollectionName,
  type OrderPatch,
  type Store,
} from './types';

interface MockDb {
  collections: {
    [K in CollectionName]: Record<string, CollectionMap[K]>;
  };
}

function blankDb(): MockDb {
  return {
    collections: {
      admins: {},
      moments: {},
      templates: {},
      templateVersions: {},
      packages: {},
      orders: {},
      published: {},
      settings: {},
    },
  };
}

function seededDb(): MockDb {
  const db = blankDb();
  const seed = buildSeedSeedlings();
  for (const m of seed.moments) db.collections.moments[m.id] = m;
  for (const t of seed.templates) db.collections.templates[t.id] = t;
  for (const v of seed.templateVersions) db.collections.templateVersions[v.id] = v;
  for (const p of seed.packages) db.collections.packages[p.id] = p;
  db.collections.settings.global = seed.settings;
  return db;
}

function processMarkers<T>(value: T, nowIso = new Date().toISOString()): T {
  if (value === SERVER_TIME) return nowIso as unknown as T;
  if (Array.isArray(value)) return value.map((v) => processMarkers(v, nowIso)) as unknown as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === DELETE_FIELD) continue;
      out[k] = processMarkers(v, nowIso);
    }
    return out as T;
  }
  return value;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

/**
 * Local development / test adapter. It stores JSON in .data and never runs in
 * production unless ALLOW_MOCK_IN_PRODUCTION=true is set on purpose.
 */
export class MockStore implements Store {
  readonly kind = 'mock' as const;
  private file: string;
  private db: MockDb;

  constructor(file?: string) {
    this.file = file || process.env.MOCK_DB_PATH || path.join(process.cwd(), '.data', 'mock-db.json');
    this.db = this.load();
  }

  private load(): MockDb {
    try {
      if (fs.existsSync(this.file)) {
        const parsed = JSON.parse(fs.readFileSync(this.file, 'utf8')) as MockDb;
        const base = blankDb();
        const target = base.collections as unknown as Record<string, Record<string, unknown>>;
        const source = (parsed.collections || {}) as unknown as Record<string, Record<string, unknown>>;
        for (const key of Object.keys(target)) {
          target[key] = source[key] || {};
        }
        return base;
      }
    } catch (error) {
      console.error('Mock database could not be read, starting from seed:', error);
    }
    const fresh = seededDb();
    this.persist(fresh);
    return fresh;
  }

  private persist(db: MockDb = this.db): void {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, this.file);
  }

  async list<K extends CollectionName>(collection: K): Promise<CollectionMap[K][]> {
    return clone(Object.values(this.db.collections[collection]) as CollectionMap[K][]);
  }

  async get<K extends CollectionName>(collection: K, id: string): Promise<CollectionMap[K] | null> {
    const found = this.db.collections[collection][id] as CollectionMap[K] | undefined;
    return found ? clone(found) : null;
  }

  async set<K extends CollectionName>(collection: K, data: CollectionMap[K]): Promise<void> {
    const clean = processMarkers(clone(data));
    (this.db.collections[collection] as Record<string, CollectionMap[K]>)[data.id] = clean;
    this.persist();
  }

  async remove(collection: CollectionName, id: string): Promise<void> {
    delete (this.db.collections[collection] as Record<string, unknown>)[id];
    this.persist();
  }

  async createOrder(order: Order): Promise<Order> {
    if (this.db.collections.orders[order.id]) throw new ConflictError('ORDER_EXISTS');
    const clean = processMarkers(clone(order));
    this.db.collections.orders[clean.id] = clean;
    this.persist();
    return clone(clean);
  }

  async updateOrderAtomic(
    accessKey: string,
    allowedFrom: Order['status'][],
    patch: OrderPatch,
    event: OrderStatusEvent,
  ): Promise<Order> {
    const current = this.db.collections.orders[accessKey];
    if (!current) throw new NotFoundError('ORDER_NOT_FOUND');
    if (!allowedFrom.includes(current.status)) throw new ConflictError('STATUS_CONFLICT');
    const nowIso = new Date().toISOString();
    const cleanPatch = processMarkers(clone(patch), nowIso) as OrderPatch;
    const cleanEvent = processMarkers(clone(event), nowIso);
    const next: Order = {
      ...current,
      ...cleanPatch,
      updatedAt: nowIso,
      history: [...current.history, cleanEvent],
    };
    this.db.collections.orders[accessKey] = next;
    this.persist();
    return clone(next);
  }

  async publishOrderAtomic(order: Order, publication: Publication, token: string): Promise<Order> {
    const current = this.db.collections.orders[order.id];
    if (!current) throw new NotFoundError('ORDER_NOT_FOUND');
    if (current.status !== 'APPROVED' || current.publicToken) throw new ConflictError('STATUS_CONFLICT');
    if (this.db.collections.published[publication.id]) throw new ConflictError('PUBLICATION_EXISTS');
    const nowIso = new Date().toISOString();
    const cleanPub = processMarkers(clone(publication), nowIso);
    const cleanEvent: OrderStatusEvent = {
      status: 'PUBLISHED',
      at: nowIso,
      note: 'Greeting published',
    };
    const next: Order = {
      ...current,
      status: 'PUBLISHED',
      publicToken: token,
      publicationId: cleanPub.id,
      publishedAt: nowIso,
      updatedAt: nowIso,
      history: [...current.history, cleanEvent],
    };
    this.db.collections.published[cleanPub.id] = cleanPub;
    this.db.collections.orders[order.id] = next;
    this.persist();
    return clone(next);
  }

  async extendPublicationAtomic(accessKey: string, days: number, note?: string): Promise<Publication> {
    const order = this.db.collections.orders[accessKey];
    if (!order || !order.publicationId) throw new NotFoundError('PUBLICATION_NOT_FOUND');
    const pub = this.db.collections.published[order.publicationId];
    if (!pub) throw new NotFoundError('PUBLICATION_NOT_FOUND');
    if (!['PUBLISHED', 'EXPIRED'].includes(order.status)) throw new ConflictError('STATUS_CONFLICT');
    const now = new Date();
    const nowIso = now.toISOString();
    const nextExpiry = extendExpiry(pub.expiresAt, days, now).toISOString();
    const nextPub: Publication = {
      ...pub,
      expiresAt: nextExpiry,
      active: true,
      extendedDays: pub.extendedDays + days,
      extensionHistory: [...pub.extensionHistory, { at: nowIso, days, expiresAt: nextExpiry, note }],
    };
    const nextOrder: Order = {
      ...order,
      status: 'PUBLISHED',
      updatedAt: nowIso,
      history: [...order.history, { status: 'PUBLISHED', at: nowIso, note: `Extended ${days} days` }],
    };
    delete nextOrder.expiredAt;
    this.db.collections.published[pub.id] = nextPub;
    this.db.collections.orders[accessKey] = nextOrder;
    this.persist();
    return clone(nextPub);
  }

  async expireDue(now = new Date()): Promise<number> {
    let count = 0;
    const nowIso = now.toISOString();
    for (const pub of Object.values(this.db.collections.published)) {
      if (!pub.active || !isExpired(pub.expiresAt, now)) continue;
      const order = this.db.collections.orders[pub.orderDocId];
      this.db.collections.published[pub.id] = { ...pub, active: false };
      if (order && order.status === 'PUBLISHED') {
        this.db.collections.orders[order.id] = {
          ...order,
          status: 'EXPIRED',
          expiredAt: nowIso,
          updatedAt: nowIso,
          history: [...order.history, { status: 'EXPIRED', at: nowIso }],
        };
      }
      count += 1;
    }
    if (count > 0) this.persist();
    return count;
  }
}

// Keep the imported name available for older bundles without changing behaviour.
void _extendExpiry;
void crypto;

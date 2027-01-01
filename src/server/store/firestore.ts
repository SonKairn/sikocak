import { FieldValue, Timestamp, type DocumentData } from 'firebase-admin/firestore';
import { ConflictError, NotFoundError } from '@/lib/errors';
import { extendExpiry, isExpired } from '@/lib/order-machine';
import type { Order, OrderStatusEvent, Publication } from '@/lib/types';
import { getAdminDb } from '../firebase';
import {
  DELETE_FIELD,
  SERVER_TIME,
  type CollectionMap,
  type CollectionName,
  type OrderPatch,
  type Store,
} from './types';

function toFirestore(value: unknown, key = ''): unknown {
  if (value === SERVER_TIME) return FieldValue.serverTimestamp();
  if (value === DELETE_FIELD) return FieldValue.delete();
  if (value instanceof Date) return Timestamp.fromDate(value);
  if (Array.isArray(value)) return value.map((item) => toFirestore(item, key));
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = toFirestore(v, k);
    }
    return out;
  }
  // Store expiry fields as Firestore Timestamps (server-owned dates).
  if (key === 'expiresAt' && typeof value === 'string') {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return Timestamp.fromDate(date);
  }
  return value;
}

function fromFirestore(value: unknown): unknown {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(fromFirestore);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = fromFirestore(v);
    return out;
  }
  return value;
}

function docData<T>(data: DocumentData | undefined): T | null {
  if (!data) return null;
  return fromFirestore(data) as T;
}

/** Firestore adapter. All writes happen through the Admin SDK on the server. */
export class FirestoreStore implements Store {
  readonly kind = 'firestore' as const;
  private db = getAdminDb();

  async list<K extends CollectionName>(collection: K): Promise<CollectionMap[K][]> {
    const snap = await this.db.collection(collection).get();
    return snap.docs.map((d) => ({ ...(docData<Record<string, unknown>>(d.data()) || {}), id: d.id }) as CollectionMap[K]);
  }

  async get<K extends CollectionName>(collection: K, id: string): Promise<CollectionMap[K] | null> {
    const snap = await this.db.collection(collection).doc(id).get();
    const data = docData<Record<string, unknown>>(snap.data());
    if (!data) return null;
    return { ...data, id: snap.id } as CollectionMap[K];
  }

  async set<K extends CollectionName>(collection: K, data: CollectionMap[K]): Promise<void> {
    await this.db.collection(collection).doc(data.id).set(toFirestore(data) as DocumentData);
  }

  async remove(collection: CollectionName, id: string): Promise<void> {
    await this.db.collection(collection).doc(id).delete();
  }

  async createOrder(order: Order): Promise<Order> {
    const ref = this.db.collection('orders').doc(order.id);
    return this.db.runTransaction(async (tx) => {
      const existing = await tx.get(ref);
      if (existing.exists) throw new ConflictError('ORDER_EXISTS');
      tx.create(ref, toFirestore(order) as DocumentData);
      return {
        ...order,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        history: order.history.map((h) => (h.at === SERVER_TIME ? { ...h, at: new Date().toISOString() } : h)),
      };
    });
  }

  async updateOrderAtomic(
    accessKey: string,
    allowedFrom: Order['status'][],
    patch: OrderPatch,
    event: OrderStatusEvent,
  ): Promise<Order> {
    const ref = this.db.collection('orders').doc(accessKey);
    return this.db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const current = docData<Order>(snap.data());
      if (!snap.exists || !current) throw new NotFoundError('ORDER_NOT_FOUND');
      if (!allowedFrom.includes(current.status)) throw new ConflictError('STATUS_CONFLICT');
      const nowIso = new Date().toISOString();
      const cleanEvent: OrderStatusEvent = { ...event, at: nowIso };
      tx.set(
        ref,
        toFirestore({ ...patch, updatedAt: SERVER_TIME, history: [...current.history, event] }) as DocumentData,
        { merge: true },
      );
      return {
        ...current,
        ...patch,
        id: accessKey,
        updatedAt: nowIso,
        history: [...current.history, cleanEvent],
      };
    });
  }

  async publishOrderAtomic(order: Order, publication: Publication, token: string): Promise<Order> {
    const orderRef = this.db.collection('orders').doc(order.id);
    const pubRef = this.db.collection('published').doc(publication.id);
    return this.db.runTransaction(async (tx) => {
      const orderSnap = await tx.get(orderRef);
      const pubSnap = await tx.get(pubRef);
      const current = docData<Order>(orderSnap.data());
      if (!orderSnap.exists || !current) throw new NotFoundError('ORDER_NOT_FOUND');
      if (current.status !== 'APPROVED' || current.publicToken) throw new ConflictError('STATUS_CONFLICT');
      if (pubSnap.exists) throw new ConflictError('PUBLICATION_EXISTS');
      const nowIso = new Date().toISOString();
      const event: OrderStatusEvent = { status: 'PUBLISHED', at: nowIso, note: 'Greeting published' };
      tx.create(pubRef, toFirestore(publication) as DocumentData);
      tx.update(orderRef, {
        status: 'PUBLISHED',
        publicToken: token,
        publicationId: publication.id,
        publishedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        history: [...current.history, { ...event, at: SERVER_TIME }],
      });
      return {
        ...current,
        status: 'PUBLISHED',
        publicToken: token,
        publicationId: publication.id,
        publishedAt: nowIso,
        updatedAt: nowIso,
        history: [...current.history, event],
      };
    });
  }

  async extendPublicationAtomic(accessKey: string, days: number, note?: string): Promise<Publication> {
    const orderRef = this.db.collection('orders').doc(accessKey);
    return this.db.runTransaction(async (tx) => {
      const orderSnap = await tx.get(orderRef);
      const order = docData<Order>(orderSnap.data());
      if (!orderSnap.exists || !order || !order.publicationId) throw new NotFoundError('PUBLICATION_NOT_FOUND');
      if (!['PUBLISHED', 'EXPIRED'].includes(order.status)) throw new ConflictError('STATUS_CONFLICT');
      const pubRef = this.db.collection('published').doc(order.publicationId);
      const pubSnap = await tx.get(pubRef);
      const pub = docData<Publication>(pubSnap.data());
      if (!pubSnap.exists || !pub) throw new NotFoundError('PUBLICATION_NOT_FOUND');
      const now = new Date();
      const nowIso = now.toISOString();
      const nextExpiry = extendExpiry(pub.expiresAt, days, now).toISOString();
      const extensionHistory = [...pub.extensionHistory, { at: nowIso, days, expiresAt: nextExpiry, note }];
      tx.update(pubRef, {
        expiresAt: Timestamp.fromDate(new Date(nextExpiry)),
        active: true,
        extendedDays: pub.extendedDays + days,
        extensionHistory,
      });
      tx.update(orderRef, {
        status: 'PUBLISHED',
        updatedAt: FieldValue.serverTimestamp(),
        expiredAt: FieldValue.delete(),
        history: [...order.history, { status: 'PUBLISHED', at: SERVER_TIME, note: `Extended ${days} days` }],
      });
      return {
        ...pub,
        expiresAt: nextExpiry,
        active: true,
        extendedDays: pub.extendedDays + days,
        extensionHistory,
      };
    });
  }

  async expireDue(now = new Date()): Promise<number> {
    const snap = await this.db
      .collection('published')
      .where('active', '==', true)
      .where('expiresAt', '<=', Timestamp.fromDate(now))
      .get();
    let count = 0;
    for (const doc of snap.docs) {
      const pub = docData<Publication>(doc.data());
      if (!pub || !isExpired(pub.expiresAt, now)) continue;
      await this.db.runTransaction(async (tx) => {
        const orderRef = this.db.collection('orders').doc(pub.orderDocId);
        const freshPubSnap = await tx.get(doc.ref);
        const freshPub = docData<Publication>(freshPubSnap.data());
        if (!freshPubSnap.exists || !freshPub || !freshPub.active) return;
        const orderSnap = await tx.get(orderRef);
        const order = docData<Order>(orderSnap.data());
        const nowIso = now.toISOString();
        tx.update(doc.ref, { active: false });
        if (orderSnap.exists && order && order.status === 'PUBLISHED') {
          tx.update(orderRef, {
            status: 'EXPIRED',
            expiredAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
            history: [...order.history, { status: 'EXPIRED', at: SERVER_TIME }],
          });
        }
        count += 1;
      });
    }
    // Return the count we observed; per-document races only reduce the real work.
    void nowIsoUnused;
    return count;
  }
}

const nowIsoUnused = '';

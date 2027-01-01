import type {
  Moment,
  Order,
  OrderStatus,
  OrderStatusEvent,
  Package,
  Publication,
  Settings,
  Template,
  TemplateVersion,
} from '@/lib/types';

export const SERVER_TIME = '__SERVER_TIME__';
export const DELETE_FIELD = '__DELETE_FIELD__';

export type CollectionName =
  | 'admins'
  | 'moments'
  | 'templates'
  | 'templateVersions'
  | 'packages'
  | 'orders'
  | 'published'
  | 'settings';

export interface CollectionMap {
  admins: { id: string; email?: string; createdAt?: string };
  moments: Moment;
  templates: Template;
  templateVersions: TemplateVersion;
  packages: Package;
  orders: Order;
  published: Publication;
  settings: Settings;
}

export type OrderPatch = Omit<Partial<Order>, 'id' | 'history' | 'updatedAt'>;

export interface Store {
  readonly kind: 'mock' | 'firestore';
  list<K extends CollectionName>(collection: K): Promise<CollectionMap[K][]>;
  get<K extends CollectionName>(collection: K, id: string): Promise<CollectionMap[K] | null>;
  set<K extends CollectionName>(collection: K, data: CollectionMap[K]): Promise<void>;
  remove(collection: CollectionName, id: string): Promise<void>;
  createOrder(order: Order): Promise<Order>;
  updateOrderAtomic(
    accessKey: string,
    allowedFrom: OrderStatus[],
    patch: OrderPatch,
    event: OrderStatusEvent,
  ): Promise<Order>;
  publishOrderAtomic(order: Order, publication: Publication, token: string): Promise<Order>;
  extendPublicationAtomic(accessKey: string, days: number, note?: string): Promise<Publication>;
  expireDue(now?: Date): Promise<number>;
}

export type Locale = 'id' | 'en';

export interface Localized {
  id: string;
  en: string;
}

export type FieldType = 'text' | 'textarea' | 'date' | 'photos' | 'voice' | 'music';

export interface TemplateField {
  key: string;
  type: FieldType;
  label: Localized;
  placeholder?: Localized;
  help?: Localized;
  required: boolean;
  maxLength?: number;
  maxFiles?: number;
}

export interface Moment {
  id: string;
  slug: string;
  name: Localized;
  tagline: Localized;
  description: Localized;
  coverImage: string;
  accent: string;
  icon: string;
  active: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  slug: string;
  momentId: string;
  name: Localized;
  description: Localized;
  coverImage: string;
  features: Localized[];
  fields: TemplateField[];
  /** Template price in IDR. 0 or missing means the template is free. */
  price?: number;
  active: boolean;
  order: number;
  latestVersion: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateVersion {
  id: string;
  templateId: string;
  version: number;
  html: string;
  fileName: string;
  size: number;
  checksum: string;
  createdAt: string;
  uploadedBy: string;
}

export interface Package {
  id: string;
  name: Localized;
  durationDays: number;
  price: number;
  features: Localized[];
  active: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'WAITING_PAYMENT'
  | 'PAYMENT_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'PUBLISHED'
  | 'EXPIRED';

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
  note?: string;
}

export interface CustomerInfo {
  name: string;
  whatsapp: string;
  email?: string;
}

export type CustomData = Record<string, string | string[]>;

export interface Order {
  id: string; // same as private access key; the URL is /order/<id>
  orderId: string; // readable ID shown in WhatsApp, e.g. GM-261231-A1B2C3
  customer: CustomerInfo;
  templateId: string;
  templateSlug: string;
  templateName: Localized;
  templateVersion: string;
  templateCover: string;
  packageId: string;
  packageName: Localized;
  durationDays: number;
  /** Template price in IDR at order time. Missing on old orders means free. */
  templatePrice?: number;
  amount: number;
  status: OrderStatus;
  fields: TemplateField[];
  customData: CustomData;
  createdAt: string;
  updatedAt: string;
  waitingAt?: string;
  proofAt?: string;
  approvedAt?: string;
  rejectedAt?: string;
  publishedAt?: string;
  expiredAt?: string;
  rejectionReason?: string;
  paymentProofRef?: string;
  proofImageUrl?: string;
  publicToken?: string;
  publicationId?: string;
  history: OrderStatusEvent[];
}

export interface Publication {
  id: string; // sha256(public token)
  tokenHash: string;
  orderId: string;
  orderDocId: string;
  templateId: string;
  templateVersion: string;
  templateName: Localized;
  templateCover: string;
  fields: TemplateField[];
  customData: CustomData;
  createdAt: string;
  expiresAt: string;
  active: boolean;
  extendedDays: number;
  extensionHistory: { at: string; days: number; expiresAt: string; note?: string }[];
}

export interface MusicOption {
  id: string;
  name: Localized;
  url: string;
  license: string;
}

export interface Testimonial {
  id: string;
  quote: Localized;
  author: string;
  role: Localized;
  real: boolean;
}

export interface Settings {
  id: string;
  adminWhatsapp: string; // local format, e.g. 083159696918
  qrisImageUrl: string;
  musicOptions: MusicOption[];
  launchNote: Localized;
  testimonials: Testimonial[];
  updatedAt: string;
}

export interface TemplatePayload {
  fields: CustomData;
  settings: { musicOptions: MusicOption[] };
  locale: Locale;
  assetsBase: string;
  demo: boolean;
  recipientName: string;
  senderName: string;
  expiresAt: string | null;
}

export interface MediaItem {
  id: string;
  url: string;
  publicId: string;
  folder: string;
  resourceType: string;
  format: string;
  bytes: number;
  originalName?: string;
  createdAt: string;
  source: 'cloudinary' | 'local';
}

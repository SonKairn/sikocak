import type { Locale, Localized, Moment, Package, Settings, Template, TemplateField } from './types';

export const BRAND = {
  name: 'Gutta Moments',
  tagline: 'Small Moments, Meaningful Memories.',
  siteUrl: 'https://guttamoments.vercel.app',
};

export const DEFAULT_WHATSAPP_LOCAL = '083159696918';
export const MAX_PRICE_IDR = 10000;
export const MAX_TEMPLATE_PRICE_IDR = 50000;
export const MIN_DURATION_DAYS = 1;
export const MAX_DURATION_DAYS = 7;
export const MAX_TEMPLATE_BYTES = 700 * 1024;
export const SITE_TIMEZONE = 'Asia/Jakarta';
export const DAY_MS = 24 * 60 * 60 * 1000;

export const LOCALES: Locale[] = ['id', 'en'];
export const DEFAULT_LOCALE: Locale = 'id';

export const MOMENT_IDS = [
  'birthday',
  'anniversary',
  'graduation',
  'wedding',
  'friendship',
  'appreciation',
  'special-moments',
] as const;

export type MomentId = (typeof MOMENT_IDS)[number];

interface SeedMoment {
  slug: MomentId;
  name: Localized;
  tagline: Localized;
  description: Localized;
  coverImage: string;
  accent: string;
  icon: string;
  active: boolean;
}

export const SEED_MOMENTS: SeedMoment[] = [
  {
    slug: 'birthday',
    name: { id: 'Ulang Tahun', en: 'Birthday' },
    tagline: { id: 'Hari yang layak dikenang.', en: 'A day worth remembering.' },
    description: {
      id: 'Bukan sekadar ucapan. Rangkaian kenangan, tawa, dan harapan yang dibuka satu per satu oleh orang yang kamu sayangi.',
      en: 'More than a wish. A trail of memories, laughter, and hopes that your favourite person opens one page at a time.',
    },
    coverImage: '/images/cake.jpg',
    accent: '#8E4A3B',
    icon: 'cake',
    active: true,
  },
  {
    slug: 'anniversary',
    name: { id: 'Hari Jadi', en: 'Anniversary' },
    tagline: { id: 'Untuk setiap tahun yang terlewati.', en: 'For every year you chose each other.' },
    description: {
      id: 'Ceritakan kembali perjalanan kalian lewat surat, foto, dan janji untuk babak berikutnya.',
      en: 'Retell your story through letters, photographs, and a promise for the next chapter.',
    },
    coverImage: '/images/table.jpg',
    accent: '#7A4B5E',
    icon: 'heart',
    active: false,
  },
  {
    slug: 'graduation',
    name: { id: 'Kelulusan', en: 'Graduation' },
    tagline: { id: 'Untuk semua kerja keras yang berbuah.', en: 'For all the hard work that bloomed.' },
    description: {
      id: 'Rayakan toga, perjuangan, dan pintu baru yang siap dibuka dengan hadiah yang personal.',
      en: 'Celebrate the cap, the late nights, and the doors about to open with a personal keepsake.',
    },
    coverImage: '/images/friends.jpg',
    accent: '#3E566B',
    icon: 'graduation',
    active: false,
  },
  {
    slug: 'wedding',
    name: { id: 'Pernikahan', en: 'Wedding' },
    tagline: { id: 'Awal dari selamanya.', en: 'The beginning of always.' },
    description: {
      id: 'Ucapan hangat untuk dua orang yang memilih berjalan bersama, dibungkus seperti undangan lama.',
      en: 'A warm tribute for two people who chose to walk together, wrapped like an old invitation.',
    },
    coverImage: '/images/table.jpg',
    accent: '#8B6F56',
    icon: 'rings',
    active: false,
  },
  {
    slug: 'friendship',
    name: { id: 'Persahabatan', en: 'Friendship' },
    tagline: { id: 'Untuk teman yang jadi rumah.', en: 'For the friend who became home.' },
    description: {
      id: 'Inside jokes, foto yang sedikit blur, dan pengingat bahwa kalian selalu punya satu sama lain.',
      en: 'Inside jokes, slightly blurry photos, and a reminder that you will always have each other.',
    },
    coverImage: '/images/friends.jpg',
    accent: '#6B7551',
    icon: 'users',
    active: false,
  },
  {
    slug: 'appreciation',
    name: { id: 'Ungkapan Terima Kasih', en: 'Appreciation' },
    tagline: { id: 'Untuk jasa yang tak ingin dilupakan.', en: 'For kindness you never want to forget.' },
    description: {
      id: 'Sampaikan terima kasih yang tulus untuk guru, orang tua, rekan, atau siapa pun yang berarti.',
      en: 'Say a heartfelt thank you to a teacher, parent, colleague, or anyone who made a difference.',
    },
    coverImage: '/images/flowers.jpg',
    accent: '#B0793C',
    icon: 'flower',
    active: false,
  },
  {
    slug: 'special-moments',
    name: { id: 'Momen Spesial', en: 'Special Moments' },
    tagline: { id: 'Untuk alasan kecil yang besar artinya.', en: 'For small reasons that mean a lot.' },
    description: {
      id: 'Permintaan maaf, ucapan semangat, atau kejutan kecil di hari biasa. Setiap momen punya ceritanya.',
      en: 'A gentle apology, a word of courage, or a small surprise on an ordinary day. Every moment has a story.',
    },
    coverImage: '/images/gift.jpg',
    accent: '#4D5D73',
    icon: 'sparkles',
    active: false,
  },
];

export const SEED_PACKAGES: Package[] = [
  {
    id: 'basic',
    name: { id: 'Basic', en: 'Basic' },
    durationDays: 1,
    price: 3000,
    features: [
      { id: 'Aktif 1 hari penuh', en: 'Active for 1 full day' },
      { id: 'Semua fitur kustomisasi', en: 'All customization features' },
      { id: 'Link greeting pribadi', en: 'Private greeting link' },
    ],
    active: true,
    order: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'standard',
    name: { id: 'Standard', en: 'Standard' },
    durationDays: 3,
    price: 6000,
    features: [
      { id: 'Aktif 3 hari penuh', en: 'Active for 3 full days' },
      { id: 'Semua fitur kustomisasi', en: 'All customization features' },
      { id: 'Musik & voice note', en: 'Music & voice note' },
      { id: 'Link greeting pribadi', en: 'Private greeting link' },
    ],
    active: true,
    order: 2,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'premium',
    name: { id: 'Premium', en: 'Premium' },
    durationDays: 7,
    price: 10000,
    features: [
      { id: 'Aktif 7 hari penuh', en: 'Active for 7 full days' },
      { id: 'Semua fitur kustomisasi', en: 'All customization features' },
      { id: 'Musik & voice note', en: 'Music & voice note' },
      { id: 'Link greeting pribadi', en: 'Private greeting link' },
      { id: 'Prioritas pemeriksaan', en: 'Priority order check' },
    ],
    active: true,
    order: 3,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export const BIRTHDAY_FIELDS: TemplateField[] = [
  {
    key: 'recipientName',
    type: 'text',
    label: { id: 'Nama penerima', en: 'Recipient’s name' },
    placeholder: { id: 'Contoh: Nara', en: 'e.g. Nara' },
    help: { id: 'Nama ini muncul di sampul dan surat.', en: 'This name appears on the cover and letter.' },
    required: true,
    maxLength: 40,
  },
  {
    key: 'senderName',
    type: 'text',
    label: { id: 'Nama pengirim', en: 'Your name' },
    placeholder: { id: 'Contoh: Raka', en: 'e.g. Raka' },
    required: true,
    maxLength: 40,
  },
  {
    key: 'message',
    type: 'textarea',
    label: { id: 'Pesan utama', en: 'Main message' },
    placeholder: {
      id: 'Tulis hal yang paling ingin kamu sampaikan...',
      en: 'Write what you most want to say...',
    },
    required: true,
    maxLength: 1200,
  },
  {
    key: 'specialDate',
    type: 'date',
    label: { id: 'Tanggal istimewa', en: 'Special date' },
    help: { id: 'Biasanya tanggal ulang tahunnya.', en: 'Usually their birthday.' },
    required: true,
  },
  {
    key: 'photos',
    type: 'photos',
    label: { id: 'Foto-foto kenangan', en: 'Memory photographs' },
    help: {
      id: 'Unggah hingga 8 foto. JPG, PNG, atau WebP, maksimal 8 MB per foto.',
      en: 'Upload up to 8 photos. JPG, PNG, or WebP, up to 8 MB each.',
    },
    required: false,
    maxFiles: 8,
  },
  {
    key: 'hiddenNote',
    type: 'textarea',
    label: { id: 'Pesan rahasia di kantong terakhir', en: 'Secret note in the final pocket' },
    placeholder: {
      id: 'Sesuatu yang hanya berani kamu tulis di akhir...',
      en: 'Something you only dare to write at the very end...',
    },
    required: false,
    maxLength: 280,
  },
  {
    key: 'voiceNote',
    type: 'voice',
    label: { id: 'Voice note (opsional)', en: 'Voice note (optional)' },
    help: {
      id: 'Rekaman singkat maksimal 10 MB. Format MP3, M4A, WAV, atau OGG.',
      en: 'A short recording up to 10 MB. MP3, M4A, WAV, or OGG.',
    },
    required: false,
    maxFiles: 1,
  },
  {
    key: 'music',
    type: 'music',
    label: { id: 'Musik latar', en: 'Background music' },
    required: true,
  },
];

// No built-in template. The admin uploads every template from the dashboard.
export const SEED_TEMPLATES: Template[] = [];

export const DEFAULT_MUSIC = [
  {
    id: 'paper-waltz',
    name: { id: 'Paper Waltz', en: 'Paper Waltz' },
    url: '/audio/paper-waltz.mp3',
    license: 'Original composition for Gutta Moments, generated with scripts/make_audio.py.',
  },
  {
    id: 'slow-sunday',
    name: { id: 'Slow Sunday', en: 'Slow Sunday' },
    url: '/audio/slow-sunday.mp3',
    license: 'Original composition for Gutta Moments, generated with scripts/make_audio.py.',
  },
];

export const SEED_SETTINGS: Settings = {
  id: 'global',
  adminWhatsapp: DEFAULT_WHATSAPP_LOCAL,
  qrisImageUrl: '',
  musicOptions: DEFAULT_MUSIC,
  launchNote: {
    id: 'Kami percaya hadiah terbaik tidak selalu paling besar. Kadang ia hanya perlu datang tepat waktu, ditulis dengan sungguh-sungguh, dan disimpan lama. Gutta Moments adalah studio kecil yang membuat alasan untuk merayakan orang-orang terdekat.',
    en: 'We believe the best gift is not always the biggest. Sometimes it only needs to arrive at the right time, be written with care, and be kept for a long while. Gutta Moments is a small studio that makes reasons to celebrate the people closest to us.',
  },
  testimonials: [],
  updatedAt: '2026-01-01T00:00:00.000Z',
};

export const DEMO_DATA: Record<string, string | string[]> = {
  recipientName: 'Nara',
  senderName: 'Raka',
  message:
    'Selamat ulang tahun, Nara. Terima kasih sudah tumbuh menjadi orang yang begitu hangat dan sabar. Semoga tahun ini membawa lebih banyak tawa, keberanian, dan waktu untuk hal-hal yang kamu cintai. Aku bersyukur bisa menyaksikan perjalananmu.',
  specialDate: '2026-12-31',
  photos: ['/images/friends.jpg', '/images/cake.jpg', '/images/flowers.jpg', '/images/celebration.jpg', '/images/table.jpg', '/images/gift.jpg'],
  hiddenNote: 'Ada satu hal lagi: aku akan selalu ada, bahkan di hari-hari yang biasa saja.',
  voiceNote: '',
  music: 'paper-waltz',
};

export const PACKAGE_FOLDER_MAP = {
  cover: 'guttamoments/template-covers',
  'template-asset': 'guttamoments/template-assets',
  'customer-photo': 'guttamoments/customer-photos',
  'customer-audio': 'guttamoments/customer-audio',
  'background-music': 'guttamoments/background-music',
} as const;

export type UploadPurpose = keyof typeof PACKAGE_FOLDER_MAP;

export const UPLOAD_RULES: Record<
  UploadPurpose,
  { maxBytes: number; mime: string[]; extensions: string[]; label: string }
> = {
  cover: { maxBytes: 5 * 1024 * 1024, mime: ['image/jpeg', 'image/png', 'image/webp'], extensions: ['jpg', 'jpeg', 'png', 'webp'], label: 'JPG, PNG, WebP up to 5 MB' },
  'template-asset': { maxBytes: 10 * 1024 * 1024, mime: ['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg'], extensions: ['jpg', 'jpeg', 'png', 'webp', 'mp3', 'm4a', 'wav', 'ogg'], label: 'Image or audio file up to 10 MB' },
  'customer-photo': { maxBytes: 8 * 1024 * 1024, mime: ['image/jpeg', 'image/png', 'image/webp'], extensions: ['jpg', 'jpeg', 'png', 'webp'], label: 'JPG, PNG, WebP up to 8 MB' },
  'customer-audio': { maxBytes: 10 * 1024 * 1024, mime: ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/webm'], extensions: ['mp3', 'm4a', 'wav', 'ogg', 'webm'], label: 'MP3, M4A, WAV, OGG up to 10 MB' },
  'background-music': { maxBytes: 10 * 1024 * 1024, mime: ['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg'], extensions: ['mp3', 'm4a', 'wav', 'ogg'], label: 'MP3, M4A, WAV, OGG up to 10 MB' },
};

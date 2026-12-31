export type NavPage =
  | 'beranda'
  | 'iot'
  | 'marketplace'
  | 'kalender'
  | 'forum';

export type WeatherLayer = 'Hujan' | 'Angin' | 'Suhu' | 'Awan';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  avatarInitial: string;
  region: string;
}

export interface ForecastDay {
  day: string;
  icon: 'rain' | 'cloud' | 'sun';
  temp: number;
  rainChance: number;
}

export interface TaskItem {
  id: string;
  landId: string;
  title: string;
  timeRange: string;
  description: string;
  done: boolean;
  date: string;
  category: 'Irigasi' | 'Pemupukan' | 'Hama' | 'IoT' | 'Panen';
}

export interface LandPlot {
  id: string;
  name: string;
  shortName: string;
  areaHa: number;
  variety: string;
  plantingDate: string;
  dayAfterPlanting: number;
  locationLabel: string;
  coordinates: { xPercent: number; yPercent: number };
  healthPercent: number;
  healthStatus: string;
  healthNote: string;
  windSpeed: number;
  windNote: string;
  temperature: number;
  tempNote: string;
  soilMoisture: number;
  moistureNote: string;
  humidityAir: number;
  weatherCondition: string;
  forecast: ForecastDay[];
  advice: string;
  phSoil: number;
  nitrogenStatus: string;
  pestRisk: string;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  summary: string;
  content: string;
  tone: 'info' | 'warning' | 'success';
  icon: 'cloud' | 'chart' | 'leaf';
}

export interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
}

export type DeviceType = 'Sensor' | 'Kamera' | 'Aktuator';
export type DeviceStatus = 'online' | 'offline' | 'low_battery';
export type ConnectionType = 'LoRa' | 'WiFi' | '4G / Seluler';

export interface IoTDevice {
  id: string;
  code: string;
  landId: string;
  name: string;
  type: DeviceType;
  connection: ConnectionType;
  status: DeviceStatus;
  battery: number;
  warningText?: string;
  lastSeen: string;
}

export interface CameraPlotZone {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  moisture: number;
  status: string;
  note: string;
}

export interface FieldCamera {
  id: string;
  name: string;
  location: string;
  landId: string;
  notificationsEnabled: boolean;
  lastSnapshotAt?: string;
  zones: CameraPlotZone[];
}

export interface DeviceControlState {
  waterPump: boolean;
  autoIrrigation: boolean;
  autoIrrigationThreshold: number;
  pestTrapLamp: boolean;
  pestLampSchedule: string;
  rainAlert: boolean;
}

export interface AlertItem {
  id: string;
  landId: string;
  title: string;
  source: string;
  severity: 'warning' | 'info' | 'danger';
  icon: 'wifi' | 'moisture' | 'cloud' | 'power';
  resolved: boolean;
  targetControl?: keyof DeviceControlState;
}

export type ProductCategory =
  | 'Sensor Tanah'
  | 'Sensor Cuaca'
  | 'Sensor Air'
  | 'Gateway'
  | 'Kontroler'
  | 'Paket lengkap';

export type QuickCategory = 'Semua' | 'Tanah' | 'Cuaca' | 'Air' | 'Gateway' | 'Kontrol';

export interface MarketplaceProduct {
  id: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  quickCategory: Exclude<QuickCategory, 'Semua'>;
  connection: ConnectionType;
  price: number;
  unitLabel?: string;
  rating: number;
  soldCount: number;
  soldLabel: string;
  bgTone: string;
  icon: 'sprout' | 'leaf' | 'moisture' | 'drop' | 'iot' | 'shop';
  description: string;
  specs: string[];
  stock: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  landName: string;
  address: string;
  paymentMethod: string;
  items: Array<{ productId: string; name: string; quantity: number; price: number }>;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: 'Diproses' | 'Dikirim' | 'Selesai';
}

export interface ForumReply {
  id: string;
  author: string;
  role: string;
  timeAgo: string;
  text: string;
}

export interface ForumTopic {
  id: string;
  title: string;
  category: 'Hama & Penyakit' | 'Cuaca & Irigasi' | 'Pemupukan' | 'Perangkat IoT';
  author: string;
  region: string;
  timeAgo: string;
  excerpt: string;
  likes: number;
  likedByMe?: boolean;
  replies: ForumReply[];
}

export interface AppSettings {
  tempUnit: 'C' | 'F';
  autoSyncMinutes: number;
  rainNotification: boolean;
  lowBatteryThreshold: number;
}

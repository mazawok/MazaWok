export type Lang = 'en' | 'ur';

export type ProteinTag = 'chicken' | 'prawns' | 'fish' | 'vegetarian' | 'egg' | 'mixed';

export type DishBadge = '' | 'Best Seller' | "Chef's Special" | 'Spicy' | 'New';

export type ServingSize = 'Single' | 'Family';

export type OrderType = 'delivery' | 'takeaway' | 'dine-in';

export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export type BookingStatus = 'pending' | 'confirmed' | 'declined' | 'completed';

export type EnquiryStatus = 'new' | 'replied' | 'archived';

export type StaffRole = 'owner' | 'staff';

export type GalleryCategory = 'Food' | 'Café' | 'Events';

export type DayOfWeek =
  | 'None'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface MenuCategory {
  id: string;
  name: string;
  nameUr?: string;
  description?: string;
  descriptionUr?: string;
  sortOrder: number;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  nameUr?: string;
  description?: string;
  descriptionUr?: string;
  singlePrice: number;
  familyPrice: number | null;
  protein: ProteinTag;
  badge: DishBadge;
  imageUrl?: string;
  available: boolean;
  featured: boolean;
  sortOrder: number;
}

export interface DeliveryZone {
  id: string;
  name: string;
  feePkr: number;
  minOrderPkr: number;
  etaMinutes: string;
}

export interface SiteSettings {
  brandName: string;
  address: string;
  addressUr?: string;
  phonePrimary: string;
  phoneSecondary?: string;
  whatsappNumber: string;
  emailPrimary: string;
  emailSecondary?: string;
  openTime: string;
  closeTime: string;
  closedDay: DayOfWeek;
  bannerEnabled: boolean;
  bannerText?: string;
  bannerTextUr?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  googleReviewUrl?: string;
  deliveryZones: DeliveryZone[];
}

export interface GalleryItem {
  id: string;
  title: string;
  titleUr?: string;
  category: GalleryCategory;
  imageUrl: string;
  alt: string;
  sortOrder: number;
}

export interface GuestReview {
  id: string;
  author: string;
  source: string;
  rating: number;
  quote: string;
  published: boolean;
}

export interface CartItem {
  itemId: string;
  name: string;
  nameUr?: string;
  size: ServingSize;
  unitPrice: number;
  qty: number;
}

export interface OrderLine {
  itemId: string;
  name: string;
  size: ServingSize;
  qty: number;
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  orderType: OrderType;
  customerName: string;
  customerPhone: string;
  deliveryZone?: string;
  address?: string;
  landmark?: string;
  notes?: string;
  items: OrderLine[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  status: OrderStatus;
  createdAtMs: number;
}

export interface BookingRequest {
  id: string;
  customerName: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  guests: number;
  occasion: string;
  notes?: string;
  status: BookingStatus;
  createdAtMs: number;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  message: string;
  status: EnquiryStatus;
  createdAtMs: number;
}

export interface StaffMember {
  email: string;
  name: string;
  role: StaffRole;
  active: boolean;
  addedBy: string;
}

export const FIELD_LIMITS = {
  categoryName: 80,
  categoryNameUr: 120,
  categoryDesc: 240,
  categoryDescUr: 300,
  dishName: 120,
  dishNameUr: 160,
  dishDesc: 320,
  dishDescUr: 400,
  imageUrl: 500,
  customerName: 100,
  phone: 24,
  email: 120,
  address: 300,
  landmark: 160,
  notes: 400,
  message: 1000,
  occasion: 60,
  deliveryZone: 80,
  bannerText: 200,
  bannerTextUr: 260,
  maxCartLines: 30,
  maxQty: 50,
  maxPrice: 100000,
  maxGuests: 80,
  maxZones: 15,
} as const;

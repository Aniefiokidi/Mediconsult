export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN';
export type ConsultMode = 'AUDIO' | 'VIDEO' | 'CHAT';
export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED';

export interface User {
  id: string;
  email: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface Patient {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  address?: string;
  bloodGroup?: string;
  allergies?: string;
  preferredMode: ConsultMode;
  avatar?: string;
}

export interface Doctor {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  specialty: string;
  licenseNumber: string;
  phone: string;
  bio?: string;
  avatar?: string;
  consultationFee: number;
  rating: number;
  totalConsultations: number;
  isVerified: boolean;
  isActive: boolean;
  availability?: Availability[];
  user?: { email: string; isActive: boolean; createdAt: string };
}

export interface Admin {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
}

export interface Availability {
  id: string;
  doctorId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
}

export interface Booking {
  id: string;
  patientId: string;
  doctorId: string;
  scheduledAt: string;
  mode: ConsultMode;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  amount: number;
  reason?: string;
  stripePaymentId?: string;
  createdAt: string;
  doctor?: Partial<Doctor>;
  patient?: Partial<Patient>;
  prescription?: Prescription;
  notes?: ConsultationNote[];
}

export interface ConsultationNote {
  id: string;
  bookingId: string;
  doctorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

export interface Prescription {
  id: string;
  bookingId: string;
  patientId: string;
  doctorId: string;
  medications: Medication[];
  instructions?: string;
  fileUrl?: string;
  createdAt: string;
  doctor?: Partial<Doctor>;
  patient?: Partial<Patient>;
  booking?: Partial<Booking>;
}

export interface RefillReminder {
  id: string;
  patientId: string;
  medicationName: string;
  refillDate: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: string;
  features: string[];
  stripePriceId: string;
  isActive: boolean;
}

export interface Subscription {
  id: string;
  patientId: string;
  planId: string;
  plan: SubscriptionPlan;
  stripeSubId: string;
  status: string;
  currentPeriodEnd: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
  isActive: boolean;
}

export interface Order {
  id: string;
  patientId: string;
  items: OrderItem[];
  total: number;
  status: string;
  shippingAddress: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  price: number;
}

export interface HealthArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category: string;
  tags: string[];
  coverImage?: string;
  authorName: string;
  isPublished: boolean;
  status: string;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface Earning {
  id: string;
  doctorId: string;
  bookingId: string;
  amount: number;
  platformFee: number;
  netAmount: number;
  createdAt: string;
  booking?: Partial<Booking>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: unknown[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CartItem {
  product: Product;
  quantity: number;
}

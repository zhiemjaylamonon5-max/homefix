export type UserRole = 'customer' | 'technician' | 'admin';

export type VerificationStatus = 'pending' | 'verified' | 'suspended';

export type BookingStatus =
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export type PaymentMethod = 'cash' | 'gcash' | 'card' | 'bank_transfer';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  address: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Technician {
  id: string;
  bio: string;
  years_experience: number;
  service_area: string;
  is_available: boolean;
  verification_status: VerificationStatus;
  created_at: string;
  updated_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string;
  icon_name: string;
  created_at: string;
}

export interface Service {
  id: string;
  category_id: string;
  name: string;
  description: string;
  base_price: number;
  estimated_duration_mins: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  service_categories?: ServiceCategory;
}

export interface TechnicianService {
  technician_id: string;
  service_id: string;
  custom_price: number;
  is_available: boolean;
  created_at: string;
  updated_at: string;
  services?: Service;
}

export interface Booking {
  id: string;
  customer_id: string;
  technician_id: string;
  service_address: string;
  problem_description: string;
  scheduled_at: string;
  status: BookingStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface BookingServiceItem {
  booking_id: string;
  service_id: string;
  quantity: number;
  agreed_price: number;
  created_at: string;
  services?: {
    id: string;
    name: string;
    estimated_duration_mins: number;
  };
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  transaction_reference: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  booking_id: string;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
}

export interface TechnicianDirectoryItem {
  id: string;
  full_name: string;
  avatar_url: string | null;
  bio: string;
  years_experience: number;
  service_area: string;
  is_available: boolean;
  verification_status: VerificationStatus;
  created_at: string;
  average_rating: number;
  total_reviews: number;
  completed_jobs: number;
  active_services_count: number;
  starting_price: number | null;
}

export interface PublicReviewItem {
  id: string;
  booking_id: string;
  rating: number;
  comment: string;
  created_at: string;
  technician_id: string;
  technician_name: string;
  customer_name: string;
}

export interface BookingSummaryItem {
  id: string;
  customer_id: string;
  customer_name: string;
  technician_id: string;
  technician_name: string;
  service_address: string;
  problem_description: string;
  scheduled_at: string;
  status: BookingStatus;
  notes: string;
  created_at: string;
  updated_at: string;
  total_amount: number;
  total_items: number;
  payment_status: PaymentStatus | null;
  payment_method: PaymentMethod | null;
  has_review: boolean;
}

export interface AdminDashboardSummary {
  total_users: number;
  total_customers: number;
  total_technicians: number;
  total_active_services: number;
  total_bookings: number;
  pending_bookings: number;
  accepted_bookings: number;
  in_progress_bookings: number;
  completed_bookings: number;
  total_paid_revenue: number;
  pending_payments_count: number;
}

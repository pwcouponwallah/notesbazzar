
export enum ExamType {
  SSC = 'SSC',
  BANKING = 'Banking',
  UPSC = 'UPSC',
  RAILWAYS = 'Railways',
  ALL = 'General'
}

export enum PaymentMode {
  RAZORPAY = 'razorpay',
  PAYPAL = 'paypal',
  WHATSAPP = 'whatsapp' // Fallback
}

export interface Note {
  id: string;
  title: string;
  category: string;
  examType: ExamType;
  description: string;
  price: number;
  originalPrice?: number;
  previewImages: string[];
  fileUrl: string; // The download link
  rating: number;
  reviewsCount: number;
  isBestseller: boolean;
  studentsBought?: string; 
}

export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  purchasedNotes: string[];
  membershipType: 'none' | 'basic' | 'pro' | 'elite';
  membershipExpiry?: number;
  referralCode?: string;
}

export interface Order {
  id: string;
  user_email: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  product_id: string;
  payment_id: string;
  created_at: string;
}

export interface SiteSettings {
  razorpay_key: string;
  paypal_client_id: string;
  enable_razorpay: boolean;
  enable_paypal: boolean;
  emailjs_service_id?: string;
  emailjs_template_id?: string;
  emailjs_public_key?: string;
}

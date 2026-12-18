export type BookCondition = 'Like New' | 'Very Good' | 'Good' | 'Fair';

export type BookAvailability = 'Available' | 'Currently on Loan' | 'Reserved';

export interface CoverStyle {
  bg: string;
  text: string;
  accent: string;
  variant: 'classic' | 'modern' | 'minimal' | 'literary';
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  author: string;
  category: string;
  publisher: string;
  language: string;
  pages: number;
  description: string;
  condition: BookCondition;
  availability: BookAvailability;
  rentalPriceBase: number; // Base 7-day fee in INR (₹)
  securityDeposit: number; // Refundable security deposit in INR (₹)
  totalCopies: number;
  availableCopies: number;
  coverImage?: string; // Optional real image path, e.g. '/covers/the-kite-runner.jpg'
  coverStyle: CoverStyle; // Editorial typographic fallback cover styling
  featured?: boolean;
  recentlyAdded?: boolean;
  isDaaneshPick?: boolean;
  isBookOfTheMonth?: boolean;
  daaneshNote?: string;
  isDemoRecord?: boolean; // Clearly flags demonstration placeholders
  addedAt: string; // ISO date
  isbn?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  featured?: boolean;
}

export type RentalStatus =
  | 'Pending Approval'
  | 'Approved'
  | 'Active'
  | 'Return Requested'
  | 'Returned'
  | 'Overdue'
  | 'Rejected';

export type DeliveryMethod = 'Self Pickup' | 'Home Delivery';

export interface RentalDurationOption {
  days: number;
  label: string;
  multiplier: number; // Multiplier applied to book.rentalPriceBase
  enabled: boolean;
}

export interface RentalRecord {
  id: string;
  referenceCode: string;
  bookId: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  durationDays: number;
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string;
  rentalFee: number;
  deliveryFee: number;
  securityDeposit: number;
  totalPayable: number;
  requestDate: string;
  rentalDate?: string;
  expectedReturnDate?: string;
  actualReturnDate?: string;
  status: RentalStatus;
  notes?: string;
  returnCondition?: BookCondition;
}

export interface RentalSubmissionConfirmation {
  id: string;
  referenceCode: string;
  bookTitle: string;
  durationDays: number;
  deliveryMethod: DeliveryMethod;
  rentalFee: number;
  deliveryFee: number;
  securityDeposit: number;
  totalPayable: number;
  requestDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export type PaymentStatus = 'Paid' | 'Pending' | 'Partially Paid';
export type RefundStatus = 'Not Applicable' | 'Held' | 'Pending Refund' | 'Refunded';

export interface PaymentRecord {
  id: string;
  rentalId: string;
  referenceCode: string;
  customerName: string;
  bookTitle: string;
  rentalFee: number;
  deliveryFee: number;
  securityDeposit: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  refundStatus: RefundStatus;
  paidAt?: string;
  refundedAt?: string;
  method: 'UPI' | 'Cash on Pickup' | 'Bank Transfer';
}

export type JournalEntryType =
  | 'Reading Reflection'
  | 'Book Review'
  | 'Literary Quote'
  | 'Recommendation'
  | 'Personal Note';

export interface JournalEntry {
  id: string;
  slug: string;
  title: string;
  type: JournalEntryType;
  excerpt: string;
  content: string[];
  quote?: string;
  quoteAttribution?: string;
  relatedBookId?: string;
  publishedAt: string;
  readTime: string;
  status: 'Published' | 'Draft';
}

export interface ReaderReview {
  id: string;
  bookId: string;
  readerName: string;
  rating: number;
  date: string;
  comment: string;
  verifiedBorrower: boolean;
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  joinedAt: string;
  status: 'Active' | 'Suspended';
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
}

export interface ContactInquiry {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface LibrarySettings {
  libraryName: string;
  tagline: string;
  ownerName: string;
  contactEmail: string;
  contactPhone: string;
  instagramHandle: string;
  pickupLocation: string;
  pickupHours: string;
  homeDeliveryFee: number;
  rentalDurations: RentalDurationOption[];
  daaneshPickBookId: string;
  bookOfTheMonthId: string;
  daaneshPickNote: string;
  bookOfTheMonthNote: string;
}

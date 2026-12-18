import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminUser,
  Book,
  BookCondition,
  Category,
  ContactInquiry,
  CustomerProfile,
  DeliveryMethod,
  JournalEntry,
  LibrarySettings,
  PaymentRecord,
  ReaderReview,
  RentalRecord,
  RentalSubmissionConfirmation,
} from '../types';
import { slugify } from '../utils/formatters';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const isPlaceholderUrl = !rawUrl || rawUrl.includes('your-project-ref.supabase.co');
const isPlaceholderKey = !rawAnonKey || rawAnonKey === 'your-public-anon-key';

export const SUPABASE_CONFIG = {
  url: rawUrl,
  anonKey: rawAnonKey,
  buckets: {
    covers: import.meta.env.VITE_STORAGE_BUCKET_COVERS || 'book-covers',
    media: import.meta.env.VITE_STORAGE_BUCKET_MEDIA || 'library-media',
  },
  isConfigured: Boolean(!isPlaceholderUrl && !isPlaceholderKey),
};

export const supabase: SupabaseClient | null = SUPABASE_CONFIG.isConfigured
  ? createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

// --- Row Mappers (snake_case <-> camelCase) ---

type DbRow = Record<string, unknown>;

function mapBook(row: DbRow): Book {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    author: String(row.author),
    category: String(row.category),
    publisher: String(row.publisher || ''),
    language: String(row.language || 'English'),
    pages: Number(row.pages || 0),
    description: String(row.description || ''),
    condition: (row.condition as Book['condition']) || 'Very Good',
    availability: (row.availability as Book['availability']) || 'Available',
    rentalPriceBase: Number(row.rental_price_base ?? 55),
    securityDeposit: Number(row.security_deposit ?? 250),
    totalCopies: Number(row.total_copies ?? 1),
    availableCopies: Number(row.available_copies ?? 0),
    coverImage: row.cover_image ? String(row.cover_image) : undefined,
    coverStyle: (row.cover_style as Book['coverStyle']) || {
      bg: '#F2EEE8',
      text: '#242424',
      accent: '#812D42',
      variant: 'literary',
    },
    featured: Boolean(row.featured),
    recentlyAdded: Boolean(row.recently_added),
    isDaaneshPick: Boolean(row.is_daanesh_pick),
    isBookOfTheMonth: Boolean(row.is_book_of_the_month),
    daaneshNote: row.daanesh_note ? String(row.daanesh_note) : undefined,
    isDemoRecord: Boolean(row.is_demo_record),
    addedAt: String(row.added_at || new Date().toISOString().split('T')[0]),
    isbn: row.isbn ? String(row.isbn) : undefined,
  };
}

function mapCategory(row: DbRow): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description || ''),
    featured: Boolean(row.featured),
  };
}

function mapJournal(row: DbRow): JournalEntry {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    type: row.type as JournalEntry['type'],
    excerpt: String(row.excerpt || ''),
    content: Array.isArray(row.content) ? row.content.map(String) : [],
    quote: row.quote ? String(row.quote) : undefined,
    quoteAttribution: row.quote_attribution ? String(row.quote_attribution) : undefined,
    relatedBookId: row.related_book_id ? String(row.related_book_id) : undefined,
    publishedAt: String(row.published_at || ''),
    readTime: String(row.read_time || '3 min read'),
    status: (row.status as JournalEntry['status']) || 'Published',
  };
}

function mapReview(row: DbRow): ReaderReview {
  return {
    id: String(row.id),
    bookId: String(row.book_id),
    readerName: String(row.reader_name || 'Guest Reader'),
    rating: Number(row.rating || 5),
    date: String(row.date || ''),
    comment: String(row.comment || ''),
    verifiedBorrower: Boolean(row.verified_borrower),
  };
}

function mapCustomer(row: DbRow): CustomerProfile {
  return {
    id: String(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    address: String(row.address || ''),
    joinedAt: String(row.joined_at || ''),
    status: (row.status as CustomerProfile['status']) || 'Active',
  };
}

function mapRental(row: DbRow): RentalRecord {
  return {
    id: String(row.id),
    referenceCode: String(row.reference_code),
    bookId: String(row.book_id),
    customerId: row.customer_id ? String(row.customer_id) : undefined,
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    durationDays: Number(row.duration_days),
    deliveryMethod: row.delivery_method as DeliveryMethod,
    deliveryAddress: row.delivery_address ? String(row.delivery_address) : undefined,
    rentalFee: Number(row.rental_fee),
    deliveryFee: Number(row.delivery_fee),
    securityDeposit: Number(row.security_deposit),
    totalPayable: Number(row.total_payable),
    requestDate: String(row.request_date),
    rentalDate: row.rental_date ? String(row.rental_date) : undefined,
    expectedReturnDate: row.expected_return_date ? String(row.expected_return_date) : undefined,
    actualReturnDate: row.actual_return_date ? String(row.actual_return_date) : undefined,
    status: row.status as RentalRecord['status'],
    notes: row.notes ? String(row.notes) : undefined,
    returnCondition: row.return_condition ? (row.return_condition as BookCondition) : undefined,
  };
}

function mapPayment(row: DbRow): PaymentRecord {
  return {
    id: String(row.id),
    rentalId: String(row.rental_id),
    referenceCode: String(row.reference_code),
    customerName: String(row.customer_name),
    bookTitle: String(row.book_title),
    rentalFee: Number(row.rental_fee),
    deliveryFee: Number(row.delivery_fee),
    securityDeposit: Number(row.security_deposit),
    totalAmount: Number(row.total_amount),
    paymentStatus: row.payment_status as PaymentRecord['paymentStatus'],
    refundStatus: row.refund_status as PaymentRecord['refundStatus'],
    paidAt: row.paid_at ? String(row.paid_at) : undefined,
    refundedAt: row.refunded_at ? String(row.refunded_at) : undefined,
    method: row.method as PaymentRecord['method'],
  };
}

function mapSettings(row: DbRow): LibrarySettings {
  return {
    libraryName: String(row.library_name || "Daanesh Durriya's Library"),
    tagline: String(row.tagline || 'Every Book Holds a Universe.'),
    ownerName: String(row.owner_name || 'Daanesh Durriya'),
    contactEmail: String(row.contact_email || ''),
    contactPhone: String(row.contact_phone || ''),
    instagramHandle: String(row.instagram_handle || ''),
    pickupLocation: String(row.pickup_location || ''),
    pickupHours: String(row.pickup_hours || ''),
    homeDeliveryFee: Number(row.home_delivery_fee ?? 40),
    rentalDurations: (row.rental_durations as LibrarySettings['rentalDurations']) || [],
    daaneshPickBookId: String(row.daanesh_pick_book_id || ''),
    bookOfTheMonthId: String(row.book_of_the_month_id || ''),
    daaneshPickNote: String(row.daanesh_pick_note || ''),
    bookOfTheMonthNote: String(row.book_of_the_month_note || ''),
  };
}

// --- Public Catalogue & Anonymous Request Operations ---

export async function fetchPublicLibraryData() {
  if (!supabase) return null;

  const [booksRes, catsRes, journalRes, reviewsRes, settingsRes] = await Promise.all([
    supabase.from('books').select('*').order('added_at', { ascending: false }),
    supabase.from('categories').select('*').order('display_order', { ascending: true }),
    supabase
      .from('journal_entries')
      .select('*')
      .eq('status', 'Published')
      .order('published_at', { ascending: false }),
    supabase.from('reader_reviews').select('*').order('date', { ascending: false }),
    supabase.from('library_settings').select('*').eq('id', 'default').maybeSingle(),
  ]);

  if (booksRes.error) throw booksRes.error;
  if (catsRes.error) throw catsRes.error;
  if (journalRes.error) throw journalRes.error;
  if (reviewsRes.error) throw reviewsRes.error;
  if (settingsRes.error) throw settingsRes.error;

  return {
    books: (booksRes.data || []).map(mapBook),
    categories: (catsRes.data || []).map(mapCategory),
    journalEntries: (journalRes.data || []).map(mapJournal),
    reviews: (reviewsRes.data || []).map(mapReview),
    settings: settingsRes.data ? mapSettings(settingsRes.data) : null,
  };
}

export async function submitPublicRentalRequest(payload: {
  bookId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  durationDays: number;
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string;
  notes?: string;
}): Promise<RentalSubmissionConfirmation> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase.rpc('submit_rental_request', {
    p_book_id: payload.bookId,
    p_customer_name: payload.customerName.trim(),
    p_customer_email: payload.customerEmail.trim(),
    p_customer_phone: payload.customerPhone.trim(),
    p_duration_days: payload.durationDays,
    p_delivery_method: payload.deliveryMethod,
    p_delivery_address: payload.deliveryAddress?.trim() || null,
    p_notes: payload.notes?.trim() || null,
  });

  if (error) throw new Error(error.message);

  const row = (Array.isArray(data) ? data[0] : data) as DbRow | null;
  if (!row) {
    throw new Error('Rental request confirmation was not returned by server.');
  }

  return {
    id: String(row.id),
    referenceCode: String(row.reference_code),
    bookTitle: String(row.book_title),
    durationDays: Number(row.duration_days),
    deliveryMethod: row.delivery_method as DeliveryMethod,
    rentalFee: Number(row.rental_fee),
    deliveryFee: Number(row.delivery_fee),
    securityDeposit: Number(row.security_deposit),
    totalPayable: Number(row.total_payable),
    requestDate: String(row.request_date),
    customerName: payload.customerName.trim(),
    customerEmail: payload.customerEmail.trim(),
    customerPhone: payload.customerPhone.trim(),
  };
}

export async function submitPublicReview(payload: {
  bookId: string;
  readerName: string;
  rating: number;
  comment: string;
}): Promise<ReaderReview> {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const { data, error } = await supabase
    .from('reader_reviews')
    .insert({
      book_id: payload.bookId,
      reader_name: payload.readerName.trim() || 'Guest Reader',
      rating: payload.rating,
      date: new Date().toISOString().split('T')[0],
      comment: payload.comment.trim(),
      verified_borrower: false,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return mapReview(data);
}

export async function submitPublicContactInquiry(payload: ContactInquiry): Promise<void> {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const { error } = await supabase.from('contact_inquiries').insert({
    name: payload.name.trim(),
    email: payload.email.trim(),
    subject: payload.subject.trim(),
    message: payload.message.trim(),
  });

  if (error) throw new Error(error.message);
}

// --- Administrator Authentication & Protected Operations ---

export async function verifyAdminSession(): Promise<AdminUser | null> {
  if (!supabase) return null;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) return null;

  const { data: isAdmin, error } = await supabase.rpc('is_admin');
  if (error || !isAdmin) {
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email || '',
    fullName:
      (session.user.user_metadata?.full_name as string | undefined) || 'Daanesh Durriya',
  };
}

export async function signInAdminWithSupabase(
  email: string,
  password: string
): Promise<AdminUser> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Invalid administrator credentials.');
  }

  const { data: isAdmin, error: roleError } = await supabase.rpc('is_admin');
  if (roleError || !isAdmin) {
    await supabase.auth.signOut();
    throw new Error('This account does not have administrator privileges.');
  }

  return {
    id: data.user.id,
    email: data.user.email || email.trim(),
    fullName: (data.user.user_metadata?.full_name as string | undefined) || 'Daanesh Durriya',
  };
}

export async function signOutAdminWithSupabase(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchAdminOperationsData() {
  if (!supabase) return null;

  const [rentalsRes, paymentsRes, customersRes, journalRes] = await Promise.all([
    supabase.from('rentals').select('*').order('request_date', { ascending: false }),
    supabase.from('payments').select('*').order('created_at', { ascending: false }),
    supabase.from('customers').select('*').order('joined_at', { ascending: false }),
    supabase.from('journal_entries').select('*').order('published_at', { ascending: false }),
  ]);

  if (rentalsRes.error) throw rentalsRes.error;
  if (paymentsRes.error) throw paymentsRes.error;
  if (customersRes.error) throw customersRes.error;
  if (journalRes.error) throw journalRes.error;

  return {
    rentals: (rentalsRes.data || []).map(mapRental),
    payments: (paymentsRes.data || []).map(mapPayment),
    customers: (customersRes.data || []).map(mapCustomer),
    journalEntries: (journalRes.data || []).map(mapJournal),
  };
}

export async function uploadBookCoverToStorage(file: File, bookTitle: string): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${slugify(bookTitle)}-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(SUPABASE_CONFIG.buckets.covers)
    .upload(filePath, file, { upsert: true });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage
    .from(SUPABASE_CONFIG.buckets.covers)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function adminCreateBook(book: Book): Promise<Book> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('books')
    .insert({
      id: book.id,
      slug: book.slug,
      title: book.title,
      author: book.author,
      category: book.category,
      publisher: book.publisher,
      language: book.language,
      pages: book.pages,
      description: book.description,
      condition: book.condition,
      availability: book.availability,
      rental_price_base: book.rentalPriceBase,
      security_deposit: book.securityDeposit,
      total_copies: book.totalCopies,
      available_copies: book.availableCopies,
      cover_image: book.coverImage || null,
      cover_style: book.coverStyle,
      featured: Boolean(book.featured),
      recently_added: Boolean(book.recentlyAdded),
      is_daanesh_pick: Boolean(book.isDaaneshPick),
      is_book_of_the_month: Boolean(book.isBookOfTheMonth),
      daanesh_note: book.daaneshNote || null,
      is_demo_record: Boolean(book.isDemoRecord),
      added_at: book.addedAt,
      isbn: book.isbn || null,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapBook(data);
}

export async function adminUpdateBook(id: string, updates: Partial<Book>): Promise<Book> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const dbUpdates: DbRow = {};
  if (updates.title !== undefined) dbUpdates.title = updates.title;
  if (updates.author !== undefined) dbUpdates.author = updates.author;
  if (updates.category !== undefined) dbUpdates.category = updates.category;
  if (updates.publisher !== undefined) dbUpdates.publisher = updates.publisher;
  if (updates.language !== undefined) dbUpdates.language = updates.language;
  if (updates.pages !== undefined) dbUpdates.pages = updates.pages;
  if (updates.description !== undefined) dbUpdates.description = updates.description;
  if (updates.condition !== undefined) dbUpdates.condition = updates.condition;
  if (updates.availability !== undefined) dbUpdates.availability = updates.availability;
  if (updates.rentalPriceBase !== undefined) dbUpdates.rental_price_base = updates.rentalPriceBase;
  if (updates.securityDeposit !== undefined) dbUpdates.security_deposit = updates.securityDeposit;
  if (updates.totalCopies !== undefined) dbUpdates.total_copies = updates.totalCopies;
  if (updates.availableCopies !== undefined) dbUpdates.available_copies = updates.availableCopies;
  if (updates.coverImage !== undefined) dbUpdates.cover_image = updates.coverImage;
  if (updates.featured !== undefined) dbUpdates.featured = updates.featured;
  if (updates.recentlyAdded !== undefined) dbUpdates.recently_added = updates.recentlyAdded;

  const { data, error } = await supabase
    .from('books')
    .update(dbUpdates)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapBook(data);
}

export async function adminDeleteBook(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('books').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminCreateCategory(cat: Category): Promise<Category> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('categories')
    .insert({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      featured: Boolean(cat.featured),
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapCategory(data);
}

export async function adminUpdateCategory(id: string, updates: Partial<Category>): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('categories').update(updates).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminDeleteCategory(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminApproveRental(rentalId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.rpc('approve_rental', { p_rental_id: rentalId });
  if (error) throw new Error(error.message);
}

export async function adminRejectRental(rentalId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.rpc('reject_rental', { p_rental_id: rentalId });
  if (error) throw new Error(error.message);
}

export async function adminMarkRentalReturned(
  rentalId: string,
  returnCondition: BookCondition
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.rpc('mark_rental_returned', {
    p_rental_id: rentalId,
    p_return_condition: returnCondition,
  });
  if (error) throw new Error(error.message);
}

export async function adminMarkPaymentPaid(paymentId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const today = new Date().toISOString().split('T')[0];
  const { error } = await supabase
    .from('payments')
    .update({ payment_status: 'Paid', refund_status: 'Held', paid_at: today })
    .eq('id', paymentId);
  if (error) throw new Error(error.message);
}

export async function adminMarkDepositRefunded(paymentId: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const today = new Date().toISOString().split('T')[0];
  const { error } = await supabase
    .from('payments')
    .update({ refund_status: 'Refunded', refunded_at: today })
    .eq('id', paymentId);
  if (error) throw new Error(error.message);
}

export async function adminSaveJournalEntry(entry: JournalEntry): Promise<JournalEntry> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('journal_entries')
    .upsert({
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      type: entry.type,
      excerpt: entry.excerpt,
      content: entry.content,
      quote: entry.quote || null,
      quote_attribution: entry.quoteAttribution || null,
      related_book_id: entry.relatedBookId || null,
      published_at: entry.publishedAt,
      read_time: entry.readTime,
      status: entry.status,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapJournal(data);
}

export async function adminDeleteJournalEntry(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('journal_entries').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminUpdateSettings(settings: LibrarySettings): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('library_settings')
    .upsert({
      id: 'default',
      library_name: settings.libraryName,
      tagline: settings.tagline,
      owner_name: settings.ownerName,
      contact_email: settings.contactEmail,
      contact_phone: settings.contactPhone,
      instagram_handle: settings.instagramHandle,
      pickup_location: settings.pickupLocation,
      pickup_hours: settings.pickupHours,
      home_delivery_fee: settings.homeDeliveryFee,
      rental_durations: settings.rentalDurations,
      daanesh_pick_book_id: settings.daaneshPickBookId,
      book_of_the_month_id: settings.bookOfTheMonthId,
      daanesh_pick_note: settings.daaneshPickNote,
      book_of_the_month_note: settings.bookOfTheMonthNote,
      updated_at: new Date().toISOString(),
    });
  if (error) throw new Error(error.message);
}

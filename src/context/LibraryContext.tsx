import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_BOOKS } from '../data/books';
import { INITIAL_CATEGORIES } from '../data/categories';
import { INITIAL_JOURNAL_ENTRIES } from '../data/journal';
import {
  INITIAL_CUSTOMERS,
  INITIAL_PAYMENTS,
  INITIAL_RENTALS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
} from '../data/mockOperations';
import {
  SUPABASE_CONFIG,
  adminApproveRental,
  adminCreateBook,
  adminCreateCategory,
  adminDeleteBook,
  adminDeleteCategory,
  adminDeleteJournalEntry,
  adminMarkDepositRefunded,
  adminMarkPaymentPaid,
  adminMarkRentalReturned,
  adminRejectRental,
  adminSaveJournalEntry,
  adminUpdateBook,
  adminUpdateCategory,
  adminUpdateSettings,
  fetchAdminOperationsData,
  fetchPublicLibraryData,
  signInAdminWithSupabase,
  signOutAdminWithSupabase,
  submitPublicContactInquiry,
  submitPublicRentalRequest,
  submitPublicReview,
  supabase,
  uploadBookCoverToStorage,
  verifyAdminSession,
} from '../services/supabase';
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
import { addDays, calculateRentalFee, slugify } from '../utils/formatters';

const WISHLIST_STORAGE_KEY = 'ddl_wishlist_v1';
const DEV_ADMIN_SESSION_KEY = 'ddl_dev_admin_session';

function readLocalWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

interface LibraryContextValue {
  books: Book[];
  categories: Category[];
  rentals: RentalRecord[];
  payments: PaymentRecord[];
  journalEntries: JournalEntry[];
  reviews: ReaderReview[];
  customers: CustomerProfile[];
  settings: LibrarySettings;
  wishlist: string[];
  adminUser: AdminUser | null;
  authLoading: boolean;
  isSupabaseConfigured: boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Admin Auth
  adminLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  adminLogout: () => Promise<void>;

  // Public Wishlist (localStorage)
  toggleWishlist: (bookId: string) => void;
  isWishlisted: (bookId: string) => boolean;

  // Public Requests, Reviews & Contact
  requestRental: (payload: {
    bookId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    durationDays: number;
    deliveryMethod: DeliveryMethod;
    deliveryAddress?: string;
    notes?: string;
  }) => Promise<RentalSubmissionConfirmation>;
  addReview: (payload: {
    bookId: string;
    rating: number;
    comment: string;
    readerName?: string;
  }) => Promise<void>;
  submitContactInquiry: (payload: ContactInquiry) => Promise<void>;

  // Books (Admin Only)
  uploadBookCover: (file: File, bookTitle: string) => Promise<string>;
  addBook: (
    book: Omit<Book, 'id' | 'slug' | 'addedAt' | 'availability' | 'availableCopies'>
  ) => Promise<Book>;
  updateBook: (id: string, updates: Partial<Book>) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;

  // Categories (Admin Only)
  addCategory: (name: string, description: string) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  // Rentals & Returns (Admin Only)
  approveRental: (rentalId: string) => Promise<void>;
  rejectRental: (rentalId: string) => Promise<void>;
  markRentalReturned: (rentalId: string, returnCondition: BookCondition) => Promise<void>;

  // Payments (Admin Only)
  markPaymentPaid: (paymentId: string) => Promise<void>;
  markDepositRefunded: (paymentId: string) => Promise<void>;

  // Journal (Admin Only)
  saveJournalEntry: (entry: Omit<JournalEntry, 'id' | 'slug'> & { id?: string }) => Promise<void>;
  deleteJournalEntry: (id: string) => Promise<void>;

  // Settings (Admin Only)
  updateSettings: (updates: Partial<LibrarySettings>) => Promise<void>;
}

const LibraryContext = createContext<LibraryContextValue | undefined>(undefined);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [books, setBooks] = useState<Book[]>(SUPABASE_CONFIG.isConfigured ? [] : INITIAL_BOOKS);
  const [categories, setCategories] = useState<Category[]>(
    SUPABASE_CONFIG.isConfigured ? [] : INITIAL_CATEGORIES
  );
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(
    SUPABASE_CONFIG.isConfigured ? [] : INITIAL_JOURNAL_ENTRIES
  );
  const [reviews, setReviews] = useState<ReaderReview[]>(
    SUPABASE_CONFIG.isConfigured ? [] : INITIAL_REVIEWS
  );
  const [settings, setSettings] = useState<LibrarySettings>(INITIAL_SETTINGS);

  // Private operational records — never exposed to anonymous visitors
  const [privateRentals, setPrivateRentals] = useState<RentalRecord[]>(
    SUPABASE_CONFIG.isConfigured ? [] : INITIAL_RENTALS
  );
  const [privatePayments, setPrivatePayments] = useState<PaymentRecord[]>(
    SUPABASE_CONFIG.isConfigured ? [] : INITIAL_PAYMENTS
  );
  const [privateCustomers, setPrivateCustomers] = useState<CustomerProfile[]>(
    SUPABASE_CONFIG.isConfigured ? [] : INITIAL_CUSTOMERS
  );

  const [wishlist, setWishlist] = useState<string[]>(() => readLocalWishlist());
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Persist wishlist locally for anonymous visitors
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  const loadAdminData = async () => {
    if (!SUPABASE_CONFIG.isConfigured) return;
    try {
      const adminData = await fetchAdminOperationsData();
      if (adminData) {
        setPrivateRentals(adminData.rentals);
        setPrivatePayments(adminData.payments);
        setPrivateCustomers(adminData.customers);
        setJournalEntries(adminData.journalEntries);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load admin records.';
      showToast(message);
    }
  };

  // Load public catalogue and verify administrator session on startup
  useEffect(() => {
    let active = true;

    async function init() {
      if (SUPABASE_CONFIG.isConfigured && supabase) {
        try {
          const publicData = await fetchPublicLibraryData();
          if (active && publicData) {
            if (publicData.books.length > 0) setBooks(publicData.books);
            else setBooks(INITIAL_BOOKS);

            if (publicData.categories.length > 0) setCategories(publicData.categories);
            else setCategories(INITIAL_CATEGORIES);

            setJournalEntries(publicData.journalEntries);
            setReviews(publicData.reviews);
            if (publicData.settings) setSettings(publicData.settings);
          }

          const verifiedAdmin = await verifyAdminSession();
          if (active) {
            setAdminUser(verifiedAdmin);
            if (verifiedAdmin) {
              await loadAdminData();
            }
          }
        } catch (err) {
          if (active) {
            setBooks(INITIAL_BOOKS);
            setCategories(INITIAL_CATEGORIES);
            setJournalEntries(INITIAL_JOURNAL_ENTRIES);
            setReviews(INITIAL_REVIEWS);
            const message = err instanceof Error ? err.message : 'Failed to connect to Supabase.';
            showToast(message);
          }
        } finally {
          if (active) setAuthLoading(false);
        }
      } else {
        // Local preview mode (when .env.local is not configured)
        if (import.meta.env.DEV) {
          const devSession = sessionStorage.getItem(DEV_ADMIN_SESSION_KEY);
          if (devSession) {
            try {
              setAdminUser(JSON.parse(devSession) as AdminUser);
            } catch {
              sessionStorage.removeItem(DEV_ADMIN_SESSION_KEY);
            }
          }
        }
        setAuthLoading(false);
      }
    }

    init();

    if (SUPABASE_CONFIG.isConfigured && supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!session?.user) {
          setAdminUser(null);
          setPrivateRentals([]);
          setPrivatePayments([]);
          setPrivateCustomers([]);
          return;
        }
        const verified = await verifyAdminSession();
        setAdminUser(verified);
        if (verified) {
          await loadAdminData();
        }
      });

      return () => {
        active = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, []);

  const adminLogin = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (SUPABASE_CONFIG.isConfigured) {
      try {
        const user = await signInAdminWithSupabase(email, password);
        setAdminUser(user);
        await loadAdminData();
        showToast(`Signed in as ${user.fullName}.`);
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Administrator sign-in failed.';
        return { ok: false, error: msg };
      }
    }

    // Unconfigured Supabase fallback: strictly allowed in Vite dev mode only
    if (!import.meta.env.DEV) {
      return {
        ok: false,
        error: 'Supabase authentication is not configured for production.',
      };
    }

    const normalized = email.trim().toLowerCase();
    if (normalized !== 'admin@daaneshlibrary.com' || password.trim().length < 4) {
      return {
        ok: false,
        error: 'Invalid local preview admin credentials.',
      };
    }

    const devAdmin: AdminUser = {
      id: 'admin-01',
      email: 'admin@daaneshlibrary.com',
      fullName: 'Daanesh Durriya',
    };
    sessionStorage.setItem(DEV_ADMIN_SESSION_KEY, JSON.stringify(devAdmin));
    setAdminUser(devAdmin);
    showToast(`Signed in as ${devAdmin.fullName} (Local Preview).`);
    return { ok: true };
  };

  const adminLogout = async () => {
    if (SUPABASE_CONFIG.isConfigured) {
      await signOutAdminWithSupabase();
      setPrivateRentals([]);
      setPrivatePayments([]);
      setPrivateCustomers([]);
      const publicData = await fetchPublicLibraryData();
      if (publicData) setJournalEntries(publicData.journalEntries);
    } else {
      sessionStorage.removeItem(DEV_ADMIN_SESSION_KEY);
    }
    setAdminUser(null);
    showToast('Administrator signed out.');
  };

  const toggleWishlist = (bookId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(bookId);
      const book = books.find((b) => b.id === bookId);
      showToast(
        exists
          ? `Removed "${book?.title || 'Book'}" from your wishlist.`
          : `Saved "${book?.title || 'Book'}" to your wishlist.`
      );
      return exists ? prev.filter((id) => id !== bookId) : [bookId, ...prev];
    });
  };

  const isWishlisted = (bookId: string) => wishlist.includes(bookId);

  const uploadBookCover = async (file: File, bookTitle: string): Promise<string> => {
    if (SUPABASE_CONFIG.isConfigured && adminUser) {
      return uploadBookCoverToStorage(file, bookTitle);
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Failed to read cover image.'));
      };
      reader.onerror = () => reject(new Error('Failed to read cover image.'));
      reader.readAsDataURL(file);
    });
  };

  const addBook = async (
    payload: Omit<Book, 'id' | 'slug' | 'addedAt' | 'availability' | 'availableCopies'>
  ) => {
    if (!adminUser) throw new Error('Administrator access required.');
    const newBook: Book = {
      ...payload,
      id: `book-${Date.now()}`,
      slug: `${slugify(payload.title)}-${Math.floor(100 + Math.random() * 900)}`,
      addedAt: new Date().toISOString().split('T')[0],
      availableCopies: payload.totalCopies,
      availability: payload.totalCopies > 0 ? 'Available' : 'Currently on Loan',
      recentlyAdded: true,
    };

    if (SUPABASE_CONFIG.isConfigured) {
      const saved = await adminCreateBook(newBook);
      setBooks((prev) => [saved, ...prev]);
      showToast(`"${saved.title}" added to the library catalogue.`);
      return saved;
    }

    setBooks((prev) => [newBook, ...prev]);
    showToast(`"${newBook.title}" added to the library catalogue.`);
    return newBook;
  };

  const updateBook = async (id: string, updates: Partial<Book>) => {
    if (!adminUser) throw new Error('Administrator access required.');
    const target = books.find((b) => b.id === id);
    if (!target) return;

    const nextAvailable =
      updates.totalCopies !== undefined && updates.availableCopies === undefined
        ? Math.min(target.availableCopies, updates.totalCopies)
        : updates.availableCopies ?? target.availableCopies;

    const nextAvailability: Book['availability'] =
      nextAvailable > 0 ? 'Available' : 'Currently on Loan';

    const mergedUpdates: Partial<Book> = {
      ...updates,
      availableCopies: nextAvailable,
      availability: nextAvailability,
    };

    if (SUPABASE_CONFIG.isConfigured) {
      const saved = await adminUpdateBook(id, mergedUpdates);
      setBooks((prev) => prev.map((b) => (b.id === id ? saved : b)));
    } else {
      setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, ...mergedUpdates } : b)));
    }
    showToast('Book record updated.');
  };

  const deleteBook = async (id: string) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    try {
      const target = books.find((b) => b.id === id);
      if (SUPABASE_CONFIG.isConfigured) {
        await adminDeleteBook(id);
      }
      setBooks((prev) => prev.filter((b) => b.id !== id));
      showToast(`Removed "${target?.title || 'Book'}" from the catalogue.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete book.');
    }
  };

  const addCategory = async (name: string, description: string) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    try {
      const newCat: Category = {
        id: `cat-${Date.now()}`,
        name,
        slug: slugify(name),
        description,
        featured: false,
      };
      if (SUPABASE_CONFIG.isConfigured) {
        const saved = await adminCreateCategory(newCat);
        setCategories((prev) => [...prev, saved]);
      } else {
        setCategories((prev) => [...prev, newCat]);
      }
      showToast(`Category "${name}" added.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to add category.');
    }
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    try {
      const nextUpdates: Partial<Category> = {
        ...updates,
        ...(updates.name ? { slug: slugify(updates.name) } : {}),
      };
      if (SUPABASE_CONFIG.isConfigured) {
        await adminUpdateCategory(id, nextUpdates);
      }
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...nextUpdates } : c))
      );
      showToast('Category updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update category.');
    }
  };

  const deleteCategory = async (id: string) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    try {
      if (SUPABASE_CONFIG.isConfigured) {
        await adminDeleteCategory(id);
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Category removed.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  const requestRental = async ({
    bookId,
    customerName,
    customerEmail,
    customerPhone,
    durationDays,
    deliveryMethod,
    deliveryAddress,
    notes,
  }: {
    bookId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    durationDays: number;
    deliveryMethod: DeliveryMethod;
    deliveryAddress?: string;
    notes?: string;
  }): Promise<RentalSubmissionConfirmation> => {
    const book = books.find((b) => b.id === bookId);
    if (!book) throw new Error('Selected book could not be found.');

    if (SUPABASE_CONFIG.isConfigured) {
      const confirmation = await submitPublicRentalRequest({
        bookId,
        customerName,
        customerEmail,
        customerPhone,
        durationDays,
        deliveryMethod,
        deliveryAddress,
        notes,
      });
      showToast(`Rental request ${confirmation.referenceCode} submitted.`);
      return confirmation;
    }

    // Local preview mode fallback
    const durationConfig =
      settings.rentalDurations.find((d) => d.days === durationDays) ||
      settings.rentalDurations[1] ||
      settings.rentalDurations[0];
    const rentalFee = calculateRentalFee(book.rentalPriceBase, durationConfig.multiplier);
    const deliveryFee = deliveryMethod === 'Home Delivery' ? settings.homeDeliveryFee : 0;
    const securityDeposit = book.securityDeposit;
    const totalPayable = rentalFee + deliveryFee + securityDeposit;
    const refCode = `DDL-2026-${Math.floor(1050 + Math.random() * 8900)}`;
    const today = new Date().toISOString().split('T')[0];

    const normalizedEmail = customerEmail.trim().toLowerCase();
    const existingCustomer = privateCustomers.find(
      (c) => c.email.toLowerCase() === normalizedEmail
    );
    const customerId = existingCustomer?.id || `cust-${Date.now()}`;

    if (existingCustomer) {
      setPrivateCustomers((prev) =>
        prev.map((c) =>
          c.id === customerId
            ? {
                ...c,
                fullName: customerName.trim(),
                phone: customerPhone.trim(),
                address: deliveryAddress?.trim() || c.address,
              }
            : c
        )
      );
    } else {
      const newCustomer: CustomerProfile = {
        id: customerId,
        fullName: customerName.trim(),
        email: normalizedEmail,
        phone: customerPhone.trim(),
        address: deliveryAddress?.trim() || '',
        joinedAt: today,
        status: 'Active',
      };
      setPrivateCustomers((prev) => [newCustomer, ...prev]);
    }

    const newRental: RentalRecord = {
      id: `rent-${Date.now()}`,
      referenceCode: refCode,
      bookId,
      customerId,
      customerName: customerName.trim(),
      customerEmail: normalizedEmail,
      customerPhone: customerPhone.trim(),
      durationDays,
      deliveryMethod,
      deliveryAddress:
        deliveryMethod === 'Home Delivery' ? deliveryAddress?.trim() : undefined,
      rentalFee,
      deliveryFee,
      securityDeposit,
      totalPayable,
      requestDate: today,
      status: 'Pending Approval',
      notes: notes?.trim() || undefined,
    };

    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      rentalId: newRental.id,
      referenceCode: refCode,
      customerName: customerName.trim(),
      bookTitle: book.title,
      rentalFee,
      deliveryFee,
      securityDeposit,
      totalAmount: totalPayable,
      paymentStatus: 'Pending',
      refundStatus: 'Not Applicable',
      method: deliveryMethod === 'Self Pickup' ? 'Cash on Pickup' : 'UPI',
    };

    setPrivateRentals((prev) => [newRental, ...prev]);
    setPrivatePayments((prev) => [newPayment, ...prev]);
    showToast(`Rental request ${refCode} submitted for "${book.title}".`);

    return {
      id: newRental.id,
      referenceCode: refCode,
      bookTitle: book.title,
      durationDays,
      deliveryMethod,
      rentalFee,
      deliveryFee,
      securityDeposit,
      totalPayable,
      requestDate: today,
      customerName: customerName.trim(),
      customerEmail: normalizedEmail,
      customerPhone: customerPhone.trim(),
    };
  };

  const approveRental = async (rentalId: string) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    const rental = privateRentals.find((r) => r.id === rentalId);
    if (!rental) return;

    try {
      if (SUPABASE_CONFIG.isConfigured) {
        await adminApproveRental(rentalId);
        const [publicData] = await Promise.all([fetchPublicLibraryData(), loadAdminData()]);
        if (publicData) setBooks(publicData.books);
        showToast(`Rental ${rental.referenceCode} approved and marked active.`);
        return;
      }

      const today = new Date().toISOString().split('T')[0];
      const expectedReturn = addDays(today, rental.durationDays);

      setPrivateRentals((prev) =>
        prev.map((r) =>
          r.id === rentalId
            ? { ...r, status: 'Active', rentalDate: today, expectedReturnDate: expectedReturn }
            : r
        )
      );
      setBooks((prev) =>
        prev.map((b) => {
          if (b.id !== rental.bookId) return b;
          const nextAvailable = Math.max(0, b.availableCopies - 1);
          return {
            ...b,
            availableCopies: nextAvailable,
            availability: nextAvailable > 0 ? 'Available' : 'Currently on Loan',
          };
        })
      );
      setPrivatePayments((prev) =>
        prev.map((p) =>
          p.rentalId === rentalId
            ? { ...p, paymentStatus: 'Paid', refundStatus: 'Held', paidAt: today }
            : p
        )
      );
      showToast(`Rental ${rental.referenceCode} approved and marked active.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to approve rental.');
    }
  };

  const rejectRental = async (rentalId: string) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    const rental = privateRentals.find((r) => r.id === rentalId);
    if (!rental) return;

    try {
      if (SUPABASE_CONFIG.isConfigured) {
        await adminRejectRental(rentalId);
      }
      setPrivateRentals((prev) =>
        prev.map((r) => (r.id === rentalId ? { ...r, status: 'Rejected' } : r))
      );
      showToast(`Rental request ${rental.referenceCode} declined.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to reject rental.');
    }
  };

  const markRentalReturned = async (rentalId: string, returnCondition: BookCondition) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    const rental = privateRentals.find((r) => r.id === rentalId);
    if (!rental) return;

    try {
      if (SUPABASE_CONFIG.isConfigured) {
        await adminMarkRentalReturned(rentalId, returnCondition);
        const [publicData] = await Promise.all([fetchPublicLibraryData(), loadAdminData()]);
        if (publicData) setBooks(publicData.books);
        showToast(`Book return recorded for ${rental.referenceCode}. Deposit queued for refund.`);
        return;
      }

      const today = new Date().toISOString().split('T')[0];

      setPrivateRentals((prev) =>
        prev.map((r) =>
          r.id === rentalId
            ? { ...r, status: 'Returned', actualReturnDate: today, returnCondition }
            : r
        )
      );
      setBooks((prev) =>
        prev.map((b) => {
          if (b.id !== rental.bookId) return b;
          const nextAvailable = Math.min(b.totalCopies, b.availableCopies + 1);
          return {
            ...b,
            availableCopies: nextAvailable,
            availability: nextAvailable > 0 ? 'Available' : 'Currently on Loan',
          };
        })
      );
      setPrivatePayments((prev) =>
        prev.map((p) =>
          p.rentalId === rentalId ? { ...p, refundStatus: 'Pending Refund' } : p
        )
      );
      showToast(`Book return recorded for ${rental.referenceCode}. Deposit queued for refund.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to record return.');
    }
  };

  const markPaymentPaid = async (paymentId: string) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    try {
      if (SUPABASE_CONFIG.isConfigured) {
        await adminMarkPaymentPaid(paymentId);
      }
      const today = new Date().toISOString().split('T')[0];
      setPrivatePayments((prev) =>
        prev.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                paymentStatus: 'Paid',
                refundStatus: p.refundStatus === 'Not Applicable' ? 'Held' : p.refundStatus,
                paidAt: today,
              }
            : p
        )
      );
      showToast('Payment marked as received.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to mark payment paid.');
    }
  };

  const markDepositRefunded = async (paymentId: string) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    try {
      if (SUPABASE_CONFIG.isConfigured) {
        await adminMarkDepositRefunded(paymentId);
      }
      const today = new Date().toISOString().split('T')[0];
      setPrivatePayments((prev) =>
        prev.map((p) =>
          p.id === paymentId ? { ...p, refundStatus: 'Refunded', refundedAt: today } : p
        )
      );
      showToast('Security deposit marked as refunded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to refund deposit.');
    }
  };

  const saveJournalEntry = async (
    entry: Omit<JournalEntry, 'id' | 'slug'> & { id?: string }
  ) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }

    try {
      const payload: JournalEntry = {
        ...entry,
        id: entry.id || `journal-${Date.now()}`,
        slug: slugify(entry.title),
      };

      if (SUPABASE_CONFIG.isConfigured) {
        const saved = await adminSaveJournalEntry(payload);
        setJournalEntries((prev) => {
          const exists = prev.some((j) => j.id === saved.id);
          return exists ? prev.map((j) => (j.id === saved.id ? saved : j)) : [saved, ...prev];
        });
      } else if (entry.id) {
        setJournalEntries((prev) => prev.map((j) => (j.id === entry.id ? payload : j)));
      } else {
        setJournalEntries((prev) => [payload, ...prev]);
      }
      showToast(entry.id ? 'Journal article updated.' : 'New journal entry saved.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save journal entry.');
    }
  };

  const deleteJournalEntry = async (id: string) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    try {
      if (SUPABASE_CONFIG.isConfigured) {
        await adminDeleteJournalEntry(id);
      }
      setJournalEntries((prev) => prev.filter((j) => j.id !== id));
      showToast('Journal entry deleted.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete journal entry.');
    }
  };

  const addReview = async ({
    bookId,
    rating,
    comment,
    readerName,
  }: {
    bookId: string;
    rating: number;
    comment: string;
    readerName?: string;
  }) => {
    const cleanName = readerName?.trim() || 'Guest Reader';
    if (SUPABASE_CONFIG.isConfigured) {
      const saved = await submitPublicReview({
        bookId,
        readerName: cleanName,
        rating,
        comment,
      });
      setReviews((prev) => [saved, ...prev]);
    } else {
      const newRev: ReaderReview = {
        id: `rev-${Date.now()}`,
        bookId,
        readerName: cleanName,
        rating,
        date: new Date().toISOString().split('T')[0],
        comment,
        verifiedBorrower: false,
      };
      setReviews((prev) => [newRev, ...prev]);
    }
    showToast('Thank you for sharing your reader review.');
  };

  const submitContactInquiry = async (payload: ContactInquiry) => {
    if (SUPABASE_CONFIG.isConfigured) {
      await submitPublicContactInquiry(payload);
    }
    showToast('Your message has been sent to the library desk.');
  };

  const updateSettings = async (updates: Partial<LibrarySettings>) => {
    if (!adminUser) {
      showToast('Administrator access required.');
      return;
    }
    try {
      const merged = { ...settings, ...updates };
      if (SUPABASE_CONFIG.isConfigured) {
        await adminUpdateSettings(merged);
      }
      setSettings(merged);
      showToast('Library settings saved.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  };

  return (
    <LibraryContext.Provider
      value={{
        books,
        categories,
        rentals: adminUser ? privateRentals : [],
        payments: adminUser ? privatePayments : [],
        journalEntries,
        reviews,
        customers: adminUser ? privateCustomers : [],
        settings,
        wishlist,
        adminUser,
        authLoading,
        isSupabaseConfigured: SUPABASE_CONFIG.isConfigured,
        toastMessage,
        showToast,
        adminLogin,
        adminLogout,
        toggleWishlist,
        isWishlisted,
        requestRental,
        addReview,
        submitContactInquiry,
        uploadBookCover,
        addBook,
        updateBook,
        deleteBook,
        addCategory,
        updateCategory,
        deleteCategory,
        approveRental,
        rejectRental,
        markRentalReturned,
        markPaymentPaid,
        markDepositRefunded,
        saveJournalEntry,
        deleteJournalEntry,
        updateSettings,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}

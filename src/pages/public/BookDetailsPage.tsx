import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, Mail, MessageCircle, Star } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { BookCover } from '../../components/books/BookCover';
import { BookGrid } from '../../components/books/BookGrid';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import type { DeliveryMethod, RentalSubmissionConfirmation } from '../../types';
import {
  buildWhatsAppUrl,
  calculateRentalFee,
  formatDate,
  formatINR,
} from '../../utils/formatters';

export const BookDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    books,
    settings,
    reviews,
    isWishlisted,
    toggleWishlist,
    requestRental,
    addReview,
  } = useLibrary();

  const book = books.find((b) => b.slug === slug);

  const enabledDurations = settings.rentalDurations.filter((d) => d.enabled);
  const [selectedDays, setSelectedDays] = useState<number>(
    enabledDurations[1]?.days || enabledDurations[0]?.days || 7
  );
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('Self Pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<RentalSubmissionConfirmation | null>(null);

  // Reader review form state
  const [readerName, setReaderName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  if (!book) {
    return (
      <div className="editorial-container py-20">
        <EmptyState
          title="Book Not Found"
          description="The edition you are looking for is not listed in the current catalogue."
          actionLabel="Return to Catalogue"
          actionTo="/books"
        />
      </div>
    );
  }

  const isAvailable = book.availability === 'Available' && book.availableCopies > 0;
  const saved = isWishlisted(book.id);

  const durationObj =
    enabledDurations.find((d) => d.days === selectedDays) || enabledDurations[0];
  const rentalFee = calculateRentalFee(book.rentalPriceBase, durationObj?.multiplier || 1);
  const deliveryFee = deliveryMethod === 'Home Delivery' ? settings.homeDeliveryFee : 0;
  const securityDeposit = book.securityDeposit;
  const totalPayable = rentalFee + deliveryFee + securityDeposit;

  const bookReviews = reviews.filter((r) => r.bookId === book.id);
  const sameAuthorBooks = books
    .filter((b) => b.id !== book.id && b.author.toLowerCase() === book.author.toLowerCase())
    .slice(0, 5);
  const similarBooks = books
    .filter(
      (b) =>
        b.id !== book.id &&
        b.category === book.category &&
        b.author.toLowerCase() !== book.author.toLowerCase()
    )
    .slice(0, 5);
  const relatedBooks = books
    .filter((b) => b.id !== book.id && !b.isDemoRecord)
    .slice(0, 5);

  const handleRequestRental = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAvailable || submitting) return;
    setRequestError(null);
    setSubmitting(true);
    try {
      const record = await requestRental({
        bookId: book.id,
        customerName,
        customerEmail,
        customerPhone,
        durationDays: selectedDays,
        deliveryMethod,
        deliveryAddress: deliveryMethod === 'Home Delivery' ? deliveryAddress : undefined,
        notes,
      });
      setConfirmation(record);
      setNotes('');
    } catch (err) {
      setRequestError(
        err instanceof Error ? err.message : 'Unable to submit rental request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim() || reviewSubmitting) return;
    setReviewSubmitting(true);
    try {
      await addReview({
        bookId: book.id,
        rating: reviewRating,
        comment: reviewComment.trim(),
        readerName: readerName.trim() || undefined,
      });
      setReviewComment('');
      setReaderName('');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const confirmationMessage = confirmation
    ? `Hello Daanesh, I have submitted a rental request (${confirmation.referenceCode}) for "${confirmation.bookTitle}" (${confirmation.durationDays} Days, ${confirmation.deliveryMethod}). Name: ${confirmation.customerName}, Phone: ${confirmation.customerPhone}, Total Payable: ${formatINR(confirmation.totalPayable)}.`
    : '';
  const whatsappConfirmUrl = confirmation
    ? buildWhatsAppUrl(settings.contactPhone, confirmationMessage)
    : '#';
  const emailConfirmUrl = confirmation
    ? `mailto:${settings.contactEmail}?subject=${encodeURIComponent(
        `Rental Request ${confirmation.referenceCode} — ${confirmation.bookTitle}`
      )}&body=${encodeURIComponent(confirmationMessage)}`
    : '#';

  return (
    <div className="bg-canvas pb-20 pt-8 lg:pb-28 lg:pt-12">
      <div className="editorial-container">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center justify-between border-b border-line pb-4 text-xs text-ink-secondary">
          <Link
            to="/books"
            className="inline-flex items-center gap-1.5 uppercase tracking-nav transition-colors hover:text-burgundy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Catalogue</span>
          </Link>
          <span className="hidden sm:inline">
            {book.category} / <span className="text-ink-primary">{book.title}</span>
          </span>
        </div>

        {/* Main Book Information Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* LEFT SIDE: Large Book Cover */}
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm lg:sticky lg:top-28 lg:max-w-none">
              <BookCover book={book} size="lg" />

              <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                <StatusBadge status={book.availability} />
                <button
                  type="button"
                  onClick={() => toggleWishlist(book.id)}
                  className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-nav transition-colors ${
                    saved ? 'text-burgundy font-medium' : 'text-ink-secondary hover:text-burgundy'
                  }`}
                >
                  <Heart className={`h-4 w-4 stroke-[1.5] ${saved ? 'fill-burgundy' : ''}`} />
                  <span>{saved ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Metadata & Rental Form */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/books?category=${encodeURIComponent(book.category)}`}
                className="editorial-label text-burgundy hover:underline"
              >
                {book.category}
              </Link>
              {book.isDemoRecord && (
                <span className="border border-line bg-surface px-2 py-0.5 text-[10px] uppercase tracking-editorial text-ink-secondary">
                  Demonstration Record
                </span>
              )}
            </div>

            <h1 className="mt-2 font-serif text-3xl leading-tight text-ink-primary sm:text-4xl lg:text-[42px]">
              {book.title}
            </h1>
            <p className="mt-2 font-literary text-2xl italic text-ink-secondary">
              {book.author}
            </p>

            {/* Book Description */}
            <p className="mt-6 text-[15px] leading-relaxed text-ink-primary/90">
              {book.description}
            </p>

            {/* Edition Details Grid */}
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-6 text-sm sm:grid-cols-3">
              <div>
                <dt className="editorial-label">Publisher</dt>
                <dd className="mt-1 text-ink-primary">{book.publisher}</dd>
              </div>
              <div>
                <dt className="editorial-label">Language</dt>
                <dd className="mt-1 text-ink-primary">{book.language}</dd>
              </div>
              <div>
                <dt className="editorial-label">Pages</dt>
                <dd className="mt-1 text-ink-primary">{book.pages} pages</dd>
              </div>
              <div>
                <dt className="editorial-label">Physical Condition</dt>
                <dd className="mt-1 text-ink-primary">{book.condition}</dd>
              </div>
              <div>
                <dt className="editorial-label">Base Rental (7 Days)</dt>
                <dd className="mt-1 text-ink-primary">{formatINR(book.rentalPriceBase)}</dd>
              </div>
              <div>
                <dt className="editorial-label">Refundable Deposit</dt>
                <dd className="mt-1 text-ink-primary">{formatINR(book.securityDeposit)}</dd>
              </div>
            </dl>

            {/* RENTAL SECTION */}
            <div className="mt-8 border border-line bg-surface p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-ink-primary">Borrow This Edition</h2>
                <span className="text-xs text-ink-secondary">
                  {book.availableCopies} of {book.totalCopies} copy available
                </span>
              </div>

              {confirmation ? (
                <div className="mt-6 border border-emerald-200 bg-canvas p-6">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <Check className="h-4 w-4" />
                    <p className="font-sans text-xs font-medium uppercase tracking-editorial">
                      Rental Request Received
                    </p>
                  </div>
                  <p className="mt-2 font-serif text-lg text-ink-primary">
                    Reference: {confirmation.referenceCode}
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {confirmation.bookTitle} &bull; {confirmation.durationDays} Days &bull;{' '}
                    {confirmation.deliveryMethod} &bull; Total: {formatINR(confirmation.totalPayable)}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                    Thank you, <strong className="text-ink-primary">{confirmation.customerName}</strong>.
                    Daanesh will review your request and send confirmation along with pickup or
                    delivery details to <strong className="text-ink-primary">{confirmation.customerEmail}</strong>{' '}
                    or WhatsApp (<strong className="text-ink-primary">{confirmation.customerPhone}</strong>).
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={whatsappConfirmUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 border border-burgundy bg-burgundy px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-nav text-white transition-colors hover:bg-burgundy-dark"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Confirm via WhatsApp</span>
                    </a>
                    <a
                      href={emailConfirmUrl}
                      className="inline-flex items-center justify-center gap-2 border border-ink-primary/80 bg-transparent px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-nav text-ink-primary transition-colors hover:border-burgundy hover:text-burgundy"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Confirm via Email</span>
                    </a>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmation(null)}
                    >
                      Close
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRequestRental} className="mt-6 space-y-6">
                  {/* Selected Book Summary */}
                  <div className="border-b border-line pb-4 text-xs text-ink-secondary">
                    <span className="editorial-label block">Selected Book</span>
                    <p className="mt-1 font-serif text-base text-ink-primary">
                      {book.title}{' '}
                      <span className="font-literary italic text-ink-secondary">
                        by {book.author}
                      </span>
                    </p>
                  </div>

                  {/* Borrower Contact Details (No Account Required) */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="borrower-name" className="editorial-label block">
                        Full Name
                      </label>
                      <input
                        id="borrower-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your full name"
                        className="editorial-input mt-2"
                      />
                    </div>
                    <div>
                      <label htmlFor="borrower-phone" className="editorial-label block">
                        Phone Number (WhatsApp)
                      </label>
                      <input
                        id="borrower-phone"
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="editorial-input mt-2"
                      />
                    </div>
                    <div>
                      <label htmlFor="borrower-email" className="editorial-label block">
                        Email Address
                      </label>
                      <input
                        id="borrower-email"
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="editorial-input mt-2"
                      />
                    </div>
                  </div>

                  {/* Rental Duration Selector */}
                  <div>
                    <label className="editorial-label block">Select Rental Duration</label>
                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {enabledDurations.map((opt) => {
                        const active = selectedDays === opt.days;
                        return (
                          <button
                            key={opt.days}
                            type="button"
                            onClick={() => setSelectedDays(opt.days)}
                            className={`border px-3 py-2.5 text-center text-xs transition-colors ${
                              active
                                ? 'border-burgundy bg-burgundy text-white'
                                : 'border-line bg-canvas text-ink-primary hover:border-ink-primary'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Delivery Method Selector */}
                  <div>
                    <label className="editorial-label block">Delivery Method</label>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {(['Self Pickup', 'Home Delivery'] as DeliveryMethod[]).map((method) => {
                        const active = deliveryMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setDeliveryMethod(method)}
                            className={`flex items-center justify-between border px-4 py-3 text-left text-xs transition-colors ${
                              active
                                ? 'border-burgundy bg-canvas text-burgundy font-medium'
                                : 'border-line bg-canvas text-ink-primary hover:border-ink-primary'
                            }`}
                          >
                            <span>{method}</span>
                            <span className="text-ink-secondary">
                              {method === 'Self Pickup'
                                ? 'Free'
                                : formatINR(settings.homeDeliveryFee)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {deliveryMethod === 'Home Delivery' && (
                    <div>
                      <label htmlFor="delivery-address" className="editorial-label block">
                        Delivery Address
                      </label>
                      <input
                        id="delivery-address"
                        type="text"
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Enter full street address and landmark"
                        className="editorial-input mt-2"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="rental-notes" className="editorial-label block">
                      Optional Note (Preferred Pickup / Delivery Time)
                    </label>
                    <input
                      id="rental-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Available Saturday evening after 5 PM"
                      className="editorial-input mt-2"
                    />
                  </div>

                  {/* Fee Breakdown */}
                  <div className="space-y-2 border-t border-line pt-5 text-sm">
                    <div className="flex justify-between text-ink-secondary">
                      <span>Rental Fee ({selectedDays} Days)</span>
                      <span className="text-ink-primary">{formatINR(rentalFee)}</span>
                    </div>
                    {deliveryFee > 0 && (
                      <div className="flex justify-between text-ink-secondary">
                        <span>Home Delivery</span>
                        <span className="text-ink-primary">{formatINR(deliveryFee)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-ink-secondary">
                      <span>Refundable Deposit</span>
                      <span className="text-ink-primary">{formatINR(securityDeposit)}</span>
                    </div>
                    <div className="flex justify-between border-t border-line pt-3 font-medium text-ink-primary">
                      <span>Total Payable</span>
                      <span className="font-serif text-lg text-burgundy">
                        {formatINR(totalPayable)}
                      </span>
                    </div>
                  </div>

                  {requestError && (
                    <p className="text-xs text-burgundy" role="alert">
                      {requestError}
                    </p>
                  )}

                  {isAvailable ? (
                    <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                      {submitting ? 'Submitting Request...' : 'Request to Rent'}
                    </Button>
                  ) : (
                    <div className="border border-burgundy/30 bg-burgundy-light/50 px-5 py-3.5 text-center">
                      <p className="font-sans text-xs font-medium uppercase tracking-editorial text-burgundy">
                        Currently on Loan
                      </p>
                      <p className="mt-1 text-xs text-ink-secondary">
                        Save this title to your wishlist to check back when it returns.
                      </p>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>

        {/* READER REVIEWS */}
        <section className="mt-20 border-t border-line pt-14">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="editorial-label">Community Notes</p>
              <h2 className="mt-2 font-serif text-2xl text-ink-primary">
                Reader Reviews ({bookReviews.length})
              </h2>

              <div className="mt-6 space-y-6">
                {bookReviews.length > 0 ? (
                  bookReviews.map((rev) => (
                    <div key={rev.id} className="border-b border-line pb-6">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="font-medium text-sm text-ink-primary">
                            {rev.readerName}
                          </span>
                          {rev.verifiedBorrower && (
                            <span className="border border-line px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-ink-secondary">
                              Borrower
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-ink-muted">{formatDate(rev.date)}</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-0.5 text-burgundy">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx < rev.rating ? 'fill-burgundy' : 'text-line'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                        {rev.comment}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-ink-secondary">
                    No reader reflections yet. Be the first to share a note on this edition.
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <form
                onSubmit={handleReviewSubmit}
                className="border border-line bg-surface p-6 space-y-4"
              >
                <h3 className="font-serif text-lg text-ink-primary">Leave a Reader Note</h3>
                <div>
                  <label htmlFor="review-name" className="editorial-label block">
                    Your Name (Optional)
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    value={readerName}
                    onChange={(e) => setReaderName(e.target.value)}
                    placeholder="Guest Reader"
                    className="editorial-input mt-2"
                  />
                </div>
                <div>
                  <label className="editorial-label block">Rating</label>
                  <div className="mt-2 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-0.5 text-burgundy"
                        aria-label={`Rate ${star} out of 5`}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= reviewRating ? 'fill-burgundy' : 'text-ink-muted'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="review-comment" className="editorial-label block">
                    Your Reflection
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share what stayed with you about this book..."
                    className="editorial-input mt-2"
                    required
                  />
                </div>
                <Button type="submit" variant="outline" size="sm" disabled={reviewSubmitting}>
                  {reviewSubmitting ? 'Posting...' : 'Post Review'}
                </Button>
              </form>
            </div>
          </div>
        </section>

        {/* MORE BY THE SAME AUTHOR */}
        {sameAuthorBooks.length > 0 && (
          <section className="mt-20 border-t border-line pt-14">
            <p className="editorial-label">Same Author</p>
            <h2 className="mt-2 mb-8 font-serif text-2xl text-ink-primary">
              More by {book.author}
            </h2>
            <BookGrid books={sameAuthorBooks} />
          </section>
        )}

        {/* SIMILAR BOOKS */}
        {similarBooks.length > 0 && (
          <section className="mt-20 border-t border-line pt-14">
            <p className="editorial-label">In {book.category}</p>
            <h2 className="mt-2 mb-8 font-serif text-2xl text-ink-primary">Similar Books</h2>
            <BookGrid books={similarBooks} />
          </section>
        )}

        {/* RELATED BOOKS */}
        <section className="mt-20 border-t border-line pt-14">
          <p className="editorial-label">From the Catalogue</p>
          <h2 className="mt-2 mb-8 font-serif text-2xl text-ink-primary">Related Books</h2>
          <BookGrid books={relatedBooks} />
        </section>
      </div>
    </div>
  );
};

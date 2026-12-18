import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLibrary } from '../../context/LibraryContext';
import { Button } from '../../components/common/Button';
import { EditorialPortrait } from '../../components/common/EditorialPortrait';
import { BookCover } from '../../components/books/BookCover';
import { BookGrid } from '../../components/books/BookGrid';
import { JournalCard } from '../../components/journal/JournalCard';

export const HomePage: React.FC = () => {
  const { books, categories, journalEntries, settings } = useLibrary();

  const featuredBooks = books.filter((b) => b.featured && !b.isDemoRecord).slice(0, 5);
  const recentlyAddedBooks = books
    .filter((b) => !b.isDemoRecord)
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    .slice(0, 5);

  const daaneshPick =
    books.find((b) => b.id === settings.daaneshPickBookId) ||
    books.find((b) => b.isDaaneshPick) ||
    books[0];

  const publishedJournal = journalEntries
    .filter((j) => j.status === 'Published')
    .slice(0, 3);

  return (
    <div className="bg-canvas">
      {/* HERO SECTION — Editorial Split Composition */}
      <section className="border-b border-line">
        <div className="editorial-container py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Headline & Actions */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              <p className="editorial-label text-burgundy">Personal Curated Collection</p>
              <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.12] tracking-tight text-ink-primary sm:text-5xl lg:text-[56px]">
                Every Book Holds a Universe.
              </h1>
              <p className="mt-5 max-w-xl font-literary text-xl leading-relaxed text-ink-secondary sm:text-2xl">
                Discover stories, explore ideas, and borrow a little world of your own.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button to="/books" variant="primary" size="lg">
                  Explore the Library
                </Button>
                <Button to="/about" variant="outline" size="lg">
                  About the Library
                </Button>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-line pt-6 text-xs text-ink-secondary">
                <span>{books.filter((b) => !b.isDemoRecord).length}+ Catalogued Editions</span>
                <span className="h-3 w-px bg-line hidden sm:inline-block" />
                <span>Self Pickup &amp; Home Delivery</span>
                <span className="h-3 w-px bg-line hidden sm:inline-block" />
                <span>Refundable Security Deposit</span>
              </div>
            </motion.div>

            {/* Right: Daanesh Durriya Editorial Portrait & Biography */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="mx-auto max-w-[380px] lg:ml-auto lg:mr-0">
                <EditorialPortrait
                  variant="hero"
                  caption="Daanesh Durriya — Personal Library Curator"
                />

                <div className="mt-5 border-t border-line pt-4">
                  <p className="editorial-label">Biography</p>
                  <h2 className="mt-1 font-serif text-lg text-ink-primary">Daanesh Durriya</h2>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                    <span className="font-medium text-ink-primary">
                      [Short Biography Placeholder — To be personalized by Daanesh Durriya.]
                    </span>{' '}
                    This section is reserved for Daanesh&apos;s own words introducing herself, her
                    journey as a reader, and how her personal shelves grew into a shared community
                    library.
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                    Every book in this catalogue belongs to her personal physical
                    collection—gathered over time across literary fiction, timeless classics,
                    mystery, fantasy, Islamic scholarship, and thoughtful non-fiction.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 1 — FEATURED BOOKS (Horizontal Editorial Layout) */}
      <section className="border-b border-line py-16 lg:py-20">
        <div className="editorial-container">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-label">Selected Editions</p>
              <h2 className="mt-2 font-serif text-3xl text-ink-primary sm:text-[34px]">
                Featured Books
              </h2>
            </div>
            <Link
              to="/books"
              className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-editorial text-ink-primary transition-colors hover:text-burgundy"
            >
              <span>View Full Catalogue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar lg:grid lg:grid-cols-5 lg:gap-7 lg:overflow-visible lg:pb-0">
            {featuredBooks.map((book) => (
              <Link
                key={book.id}
                to={`/books/${book.slug}`}
                className="group w-44 shrink-0 lg:w-auto"
              >
                <BookCover book={book} size="md" interactive />
                <div className="mt-3.5">
                  <p className="font-sans text-[10px] uppercase tracking-editorial text-ink-muted">
                    {book.category}
                  </p>
                  <h3 className="mt-1 font-serif text-[15px] leading-snug text-ink-primary transition-colors group-hover:text-burgundy line-clamp-2">
                    {book.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-secondary">{book.author}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2 — EXPLORE THE COLLECTION (Category Links) */}
      <section className="border-b border-line bg-surface py-16 lg:py-20">
        <div className="editorial-container">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-label">Browse by Subject</p>
              <h2 className="mt-2 font-serif text-3xl text-ink-primary sm:text-[34px]">
                Explore the Collection
              </h2>
            </div>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-editorial text-ink-primary transition-colors hover:text-burgundy"
            >
              <span>All Categories</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-0 border-t border-line sm:grid-cols-3 lg:grid-cols-4">
            {categories.slice(0, 12).map((cat) => {
              const count = books.filter(
                (b) => b.category.toLowerCase() === cat.name.toLowerCase()
              ).length;
              return (
                <Link
                  key={cat.id}
                  to={`/books?category=${encodeURIComponent(cat.name)}`}
                  className="group flex items-baseline justify-between border-b border-line py-4 transition-colors"
                >
                  <span className="font-serif text-base text-ink-primary transition-colors group-hover:text-burgundy">
                    {cat.name}
                  </span>
                  <span className="font-sans text-[11px] text-ink-muted group-hover:text-burgundy">
                    {count}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3 — RECENTLY ADDED (Standard Catalogue Grid) */}
      <section className="border-b border-line py-16 lg:py-20">
        <div className="editorial-container">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-label">New on the Shelves</p>
              <h2 className="mt-2 font-serif text-3xl text-ink-primary sm:text-[34px]">
                Recently Added
              </h2>
            </div>
            <Link
              to="/books"
              className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-editorial text-ink-primary transition-colors hover:text-burgundy"
            >
              <span>Browse All Titles</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <BookGrid books={recentlyAddedBooks} />
        </div>
      </section>

      {/* SECTION 4 — DAANESH'S PICK */}
      {daaneshPick && (
        <section className="border-b border-line bg-beige/60 py-16 lg:py-24">
          <div className="editorial-container">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="mx-auto w-56 sm:w-64 lg:col-span-4 lg:w-full lg:max-w-[290px]">
                <Link to={`/books/${daaneshPick.slug}`} className="group block">
                  <BookCover book={daaneshPick} size="lg" interactive />
                </Link>
              </div>

              <div className="lg:col-span-8">
                <p className="editorial-label text-burgundy">Daanesh&apos;s Pick</p>
                <h2 className="mt-3 font-serif text-3xl text-ink-primary sm:text-4xl">
                  {daaneshPick.title}
                </h2>
                <p className="mt-1.5 font-literary text-xl italic text-ink-secondary">
                  by {daaneshPick.author}
                </p>

                <blockquote className="mt-6 border-l-2 border-burgundy pl-5 font-literary text-xl leading-relaxed text-ink-primary sm:text-2xl">
                  &ldquo;{settings.daaneshPickNote}&rdquo;
                </blockquote>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Button to={`/books/${daaneshPick.slug}`} variant="primary">
                    Read More
                  </Button>
                  <Button to="/book-of-the-month" variant="outline">
                    Book of the Month
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5 — READING JOURNAL */}
      <section className="border-b border-line py-16 lg:py-20">
        <div className="editorial-container">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-label">Literary Notes &amp; Reflections</p>
              <h2 className="mt-2 font-serif text-3xl text-ink-primary sm:text-[34px]">
                Reading Journal
              </h2>
            </div>
            <Link
              to="/journal"
              className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-editorial text-ink-primary transition-colors hover:text-burgundy"
            >
              <span>All Journal Entries</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {publishedJournal.map((entry) => (
              <JournalCard key={entry.id} entry={entry} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 — ABOUT THE LIBRARY */}
      <section className="py-16 lg:py-24">
        <div className="editorial-container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="editorial-label text-burgundy">About the Library</p>
            <h2 className="mt-3 font-serif text-3xl leading-snug text-ink-primary sm:text-4xl">
              A Personal Collection, Shared One Chapter at a Time.
            </h2>
            <p className="mt-5 font-literary text-xl leading-relaxed text-ink-secondary">
              Daanesh Durriya&apos;s Library is a living physical collection spanning contemporary
              fiction, classic literature, fantasy, mystery, Islamic scholarship, and reference
              works—catalogued with care so readers can borrow real paperbacks and hardcovers
              with ease.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button to="/about" variant="outline">
                Meet Daanesh
              </Button>
              <Button to="/books" variant="ghost">
                Browse Catalogue &rarr;
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

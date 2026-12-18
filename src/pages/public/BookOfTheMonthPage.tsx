import React from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { BookCover } from '../../components/books/BookCover';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { BookGrid } from '../../components/books/BookGrid';
import { formatINR } from '../../utils/formatters';

export const BookOfTheMonthPage: React.FC = () => {
  const { books, settings } = useLibrary();

  const botm =
    books.find((b) => b.id === settings.bookOfTheMonthId) ||
    books.find((b) => b.isBookOfTheMonth) ||
    books[0];

  const pastPicks = books
    .filter((b) => b.id !== botm?.id && b.featured && !b.isDemoRecord)
    .slice(0, 5);

  if (!botm) return null;

  return (
    <div className="bg-canvas pb-24 pt-12 lg:pt-16">
      <div className="editorial-container">
        <header className="border-b border-line pb-10">
          <p className="editorial-label text-burgundy">Monthly Feature</p>
          <h1 className="mt-2 font-serif text-4xl text-ink-primary sm:text-5xl">
            Book of the Month
          </h1>
          <p className="mt-3 max-w-2xl font-literary text-xl text-ink-secondary">
            One carefully chosen edition from Daanesh&apos;s shelves, highlighted each month for
            slow, attentive reading.
          </p>
        </header>

        {/* Main Feature Showcase */}
        <section className="mt-12 grid grid-cols-1 items-center gap-12 border border-line bg-beige/45 p-8 sm:p-12 lg:grid-cols-12 lg:gap-16">
          <div className="mx-auto w-60 sm:w-72 lg:col-span-5 lg:w-full lg:max-w-[320px]">
            <BookCover book={botm} size="lg" />
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="editorial-label text-burgundy">December Edition</span>
              <StatusBadge status={botm.availability} />
            </div>

            <h2 className="mt-3 font-serif text-3xl text-ink-primary sm:text-4xl">
              {botm.title}
            </h2>
            <p className="mt-1.5 font-literary text-2xl italic text-ink-secondary">
              by {botm.author}
            </p>

            <blockquote className="mt-6 border-l-2 border-burgundy pl-5 font-literary text-xl leading-relaxed text-ink-primary">
              &ldquo;{settings.bookOfTheMonthNote}&rdquo;
            </blockquote>

            <p className="mt-6 text-sm leading-relaxed text-ink-secondary">{botm.description}</p>

            <div className="mt-6 flex flex-wrap gap-6 border-t border-line pt-5 text-xs text-ink-secondary">
              <span>
                <strong className="text-ink-primary">Genre:</strong> {botm.category}
              </span>
              <span>
                <strong className="text-ink-primary">Pages:</strong> {botm.pages}
              </span>
              <span>
                <strong className="text-ink-primary">7-Day Rental:</strong>{' '}
                {formatINR(botm.rentalPriceBase)}
              </span>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <Button to={`/books/${botm.slug}`} variant="primary" size="lg">
                Borrow This Book
              </Button>
              <Button to="/journal" variant="outline" size="lg">
                Read Reflections
              </Button>
            </div>
          </div>
        </section>

        {/* Previous Featured Selections */}
        {pastPicks.length > 0 && (
          <section className="mt-20 border-t border-line pt-14">
            <p className="editorial-label">From the Archive</p>
            <h2 className="mt-2 mb-8 font-serif text-2xl text-ink-primary">
              Other Curated Highlights
            </h2>
            <BookGrid books={pastPicks} />
          </section>
        )}
      </div>
    </div>
  );
};

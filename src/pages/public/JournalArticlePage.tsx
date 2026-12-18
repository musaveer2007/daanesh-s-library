import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { BookCover } from '../../components/books/BookCover';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

export const JournalArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { journalEntries, books } = useLibrary();

  const entry = journalEntries.find((e) => e.slug === slug);

  if (!entry) {
    return (
      <div className="editorial-container py-20">
        <EmptyState
          title="Article Not Found"
          description="This journal entry could not be located."
          actionLabel="Back to Reading Journal"
          actionTo="/journal"
        />
      </div>
    );
  }

  const relatedBook = entry.relatedBookId
    ? books.find((b) => b.id === entry.relatedBookId)
    : undefined;

  return (
    <article className="bg-canvas pb-24 pt-10 lg:pt-14">
      <div className="editorial-container">
        <div className="mb-8 border-b border-line pb-4">
          <Link
            to="/journal"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-nav text-ink-secondary hover:text-burgundy"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Reading Journal</span>
          </Link>
        </div>

        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-editorial text-ink-secondary">
            <span className="text-burgundy">{entry.type}</span>
            <span>&bull;</span>
            <span>{formatDate(entry.publishedAt)}</span>
            <span>&bull;</span>
            <span>{entry.readTime}</span>
          </div>

          <h1 className="mt-4 font-serif text-3xl leading-tight text-ink-primary sm:text-4xl lg:text-5xl">
            {entry.title}
          </h1>

          <p className="mt-5 font-literary text-xl leading-relaxed text-ink-secondary sm:text-2xl">
            {entry.excerpt}
          </p>

          <div className="my-10 border-t border-line" />

          {entry.quote && (
            <blockquote className="mb-10 border-l-2 border-burgundy bg-surface px-6 py-5">
              <p className="font-literary text-xl italic leading-relaxed text-ink-primary">
                &ldquo;{entry.quote}&rdquo;
              </p>
              {entry.quoteAttribution && (
                <footer className="mt-2 font-sans text-xs uppercase tracking-editorial text-ink-secondary">
                  — {entry.quoteAttribution}
                </footer>
              )}
            </blockquote>
          )}

          <div className="space-y-6 text-base leading-[1.85] text-ink-primary/90">
            {entry.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {relatedBook && (
            <div className="mt-14 border border-line bg-surface p-6 sm:p-8">
              <p className="editorial-label text-burgundy">Mentioned in This Entry</p>
              <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="w-28 shrink-0">
                  <BookCover book={relatedBook} size="sm" />
                </div>
                <div className="flex-1">
                  <h3 className="font-serif text-2xl text-ink-primary">{relatedBook.title}</h3>
                  <p className="mt-1 font-literary text-lg italic text-ink-secondary">
                    {relatedBook.author}
                  </p>
                  <p className="mt-2 text-sm text-ink-secondary line-clamp-2">
                    {relatedBook.description}
                  </p>
                  <div className="mt-4">
                    <Button to={`/books/${relatedBook.slug}`} variant="outline" size="sm">
                      View Book Details
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

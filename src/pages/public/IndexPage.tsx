import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export const IndexPage: React.FC = () => {
  const { books } = useLibrary();
  const [groupBy, setGroupBy] = useState<'title' | 'author'>('title');

  const grouped = useMemo(() => {
    const sorted = [...books].sort((a, b) =>
      groupBy === 'title'
        ? a.title.localeCompare(b.title)
        : a.author.localeCompare(b.author)
    );
    const map: Record<string, typeof books> = {};
    for (const book of sorted) {
      const key = (groupBy === 'title' ? book.title : book.author)
        .charAt(0)
        .toUpperCase();
      if (!map[key]) map[key] = [];
      map[key].push(book);
    }
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [books, groupBy]);

  return (
    <div className="bg-canvas pb-24 pt-12 lg:pt-16">
      <div className="editorial-container">
        <header className="flex flex-col justify-between gap-6 border-b border-line pb-10 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-label">Complete Reference</p>
            <h1 className="mt-2 font-serif text-4xl text-ink-primary sm:text-5xl">
              Catalogue Index
            </h1>
            <p className="mt-3 font-literary text-xl text-ink-secondary">
              An alphabetical index of all catalogued editions by title or author.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => setGroupBy('title')}
              className={`pb-1 uppercase tracking-nav ${
                groupBy === 'title'
                  ? 'border-b border-burgundy font-medium text-burgundy'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              By Title
            </button>
            <button
              type="button"
              onClick={() => setGroupBy('author')}
              className={`pb-1 uppercase tracking-nav ${
                groupBy === 'author'
                  ? 'border-b border-burgundy font-medium text-burgundy'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              By Author
            </button>
          </div>
        </header>

        <div className="mt-10 space-y-12">
          {grouped.map(([letter, items]) => (
            <section key={letter} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-2">
                <span className="font-serif text-3xl text-burgundy">{letter}</span>
              </div>
              <div className="divide-y divide-line border-t border-line lg:col-span-10">
                {items.map((book) => (
                  <Link
                    key={book.id}
                    to={`/books/${book.slug}`}
                    className="group flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="font-serif text-base text-ink-primary transition-colors group-hover:text-burgundy">
                        {book.title}
                      </span>
                      <span className="ml-2.5 text-xs text-ink-secondary">
                        — {book.author}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-[11px] uppercase tracking-wider text-ink-muted">
                        {book.category}
                      </span>
                      <StatusBadge status={book.availability} subtle />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLibrary } from '../../context/LibraryContext';
import { useBookFilter, type SortOption } from '../../hooks/useBookFilter';
import { BookGrid } from '../../components/books/BookGrid';
import { EmptyState } from '../../components/common/EmptyState';

export const ExploreBooksPage: React.FC = () => {
  const { books, categories } = useLibrary();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All Books';
  const initialQuery = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [searchExpanded, setSearchExpanded] = useState(Boolean(initialQuery));
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramQ = searchParams.get('q');
    setSelectedCategory(paramCat || 'All Books');
    if (paramQ !== null) {
      setSearchQuery(paramQ);
      if (paramQ) setSearchExpanded(true);
    } else {
      setSearchQuery('');
    }
  }, [searchParams]);

  const filterCategories = ['All Books', ...categories.map((c) => c.name)];
  const filteredBooks = useBookFilter(books, selectedCategory, searchQuery, sortBy);

  const handleCategoryClick = (cat: string) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All Books') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSelectedCategory('All Books');
    setSearchQuery('');
    setSortBy('recent');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="bg-canvas pb-20 pt-12 lg:pb-28 lg:pt-16">
      <div className="editorial-container">
        {/* Large Editorial Catalogue Heading — Harvard University Press Reference */}
        <header className="pb-10">
          <p className="editorial-label">Catalogue</p>
          <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight text-ink-primary sm:text-5xl">
            Explore the Library
          </h1>
          <p className="mt-3 max-w-2xl font-literary text-xl text-ink-secondary">
            A collection of stories, ideas and perspectives waiting to be discovered.
          </p>
        </header>

        {/* Minimal Category Filter Bar */}
        <div className="border-y border-line py-4">
          <div
            role="tablist"
            aria-label="Filter books by category"
            className="flex items-center gap-x-6 gap-y-2.5 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap sm:overflow-visible sm:pb-0"
          >
            {filterCategories.map((cat) => {
              const active = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryClick(cat)}
                  className={`shrink-0 pb-1 font-sans text-xs transition-colors ${
                    active
                      ? 'border-b border-burgundy font-medium text-burgundy'
                      : 'border-b border-transparent text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Discreet Sorting & Expandable Search Row */}
        <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-xs text-ink-secondary">
            <span>
              Showing <strong className="font-medium text-ink-primary">{filteredBooks.length}</strong>{' '}
              {filteredBooks.length === 1 ? 'edition' : 'editions'}
            </span>
            {(selectedCategory !== 'All Books' || searchQuery) && (
              <>
                <span className="text-line">|</span>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-burgundy underline-offset-4 hover:underline"
                >
                  Reset
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {/* Expandable Minimal Search */}
            <div className="flex items-center gap-2">
              <AnimatePresence initial={false}>
                {searchExpanded && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 220, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Title or author..."
                      autoFocus
                      className="w-full border-b border-ink-primary/40 bg-transparent py-1 text-xs text-ink-primary placeholder:text-ink-muted focus:border-burgundy focus:outline-none"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={() => {
                  if (searchExpanded && searchQuery) {
                    setSearchQuery('');
                  } else {
                    setSearchExpanded((v) => !v);
                  }
                }}
                aria-label={searchExpanded ? 'Clear or close search' : 'Expand search'}
                className="inline-flex items-center gap-1.5 text-xs text-ink-secondary transition-colors hover:text-burgundy"
              >
                {searchExpanded && searchQuery ? (
                  <X className="h-3.5 w-3.5 stroke-[1.6]" />
                ) : (
                  <Search className="h-3.5 w-3.5 stroke-[1.6]" />
                )}
                <span className="uppercase tracking-nav text-[11px]">
                  {searchExpanded ? 'Close' : 'Search'}
                </span>
              </button>
            </div>

            <span className="hidden h-3.5 w-px bg-line sm:inline-block" />

            {/* Discreet Sorting Control */}
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="catalogue-sort" className="text-[11px] uppercase tracking-nav text-ink-secondary">
                Sort:
              </label>
              <select
                id="catalogue-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent py-1 pr-2 font-sans text-xs font-medium text-ink-primary focus:outline-none"
              >
                <option value="recent">Recently Added</option>
                <option value="alphabetical">Alphabetical (A–Z)</option>
                <option value="author">Author</option>
                <option value="availability">Availability</option>
              </select>
            </div>
          </div>
        </div>

        {/* Five-Column Desktop Book Catalogue Grid */}
        <div className="mt-4">
          {filteredBooks.length > 0 ? (
            <BookGrid books={filteredBooks} />
          ) : (
            <EmptyState
              title="No matching titles found"
              description="Try adjusting your category filter or searching with a different title or author name."
              actionLabel="View All Books"
              onAction={clearFilters}
            />
          )}
        </div>
      </div>
    </div>
  );
};

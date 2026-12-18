import React from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { BookGrid } from '../../components/books/BookGrid';
import { EmptyState } from '../../components/common/EmptyState';

export const WishlistPage: React.FC = () => {
  const { books, wishlist } = useLibrary();
  const savedBooks = books.filter((b) => wishlist.includes(b.id));

  return (
    <div className="bg-canvas pb-24 pt-12 lg:pt-16">
      <div className="editorial-container">
        <header className="border-b border-line pb-10">
          <p className="editorial-label">Saved Editions</p>
          <h1 className="mt-2 font-serif text-4xl text-ink-primary sm:text-5xl">
            Personal Wishlist
          </h1>
          <p className="mt-3 max-w-2xl font-literary text-xl text-ink-secondary">
            Titles you have set aside to borrow next.
          </p>
        </header>

        <div className="mt-12">
          {savedBooks.length > 0 ? (
            <BookGrid books={savedBooks} />
          ) : (
            <EmptyState
              title="Your wishlist is currently empty"
              description="Save any book while browsing the catalogue to keep track of what you want to read next."
              actionLabel="Explore the Library"
              actionTo="/books"
            />
          )}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import type { Book } from '../../types';
import { BookCard } from './BookCard';

interface BookGridProps {
  books: Book[];
}

/**
 * Standard Catalogue Grid:
 * Desktop: 5 columns
 * Large tablets: 4 columns
 * Small tablets: 3 columns
 * Mobile: 2 columns
 */
export const BookGrid: React.FC<BookGridProps> = ({ books }) => {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5 xl:gap-x-7 xl:gap-y-12">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
};

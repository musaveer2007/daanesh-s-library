import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import type { Book } from '../../types';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: Book;
  showWishlistAction?: boolean;
}

/**
 * Publisher-catalogue BookCard inspired by Harvard University Press.
 * Keeps the cover as the visual centrepiece with restrained typography below.
 */
export const BookCard: React.FC<BookCardProps> = ({ book, showWishlistAction = true }) => {
  const { isWishlisted, toggleWishlist } = useLibrary();
  const saved = isWishlisted(book.id);
  const isAvailable = book.availability === 'Available';

  return (
    <article className="group flex flex-col">
      <div className="relative">
        <Link to={`/books/${book.slug}`} className="block focus:outline-none">
          <BookCover book={book} size="md" interactive />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center bg-canvas/92 py-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="font-sans text-[10px] font-medium uppercase tracking-editorial text-ink-primary">
              View Details
            </span>
          </div>
        </Link>

        {showWishlistAction && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(book.id);
            }}
            aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center bg-canvas/90 transition-all duration-200 ${
              saved
                ? 'opacity-100 text-burgundy'
                : 'opacity-0 text-ink-secondary hover:text-burgundy group-hover:opacity-100 focus:opacity-100'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 stroke-[1.6] ${saved ? 'fill-burgundy' : ''}`} />
          </button>
        )}
      </div>

      <div className="mt-3.5 flex flex-1 flex-col">
        <Link
          to={`/books/${book.slug}`}
          className="font-serif text-[15px] leading-snug text-ink-primary transition-colors duration-200 group-hover:text-burgundy line-clamp-2"
        >
          {book.title}
        </Link>
        <p className="mt-1 font-sans text-xs text-ink-secondary line-clamp-1">{book.author}</p>

        <div className="mt-2.5 flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isAvailable ? 'bg-emerald-700/80' : 'bg-burgundy/80'
            }`}
          />
          <span className="font-sans text-[11px] text-ink-secondary">
            {book.availability}
          </span>
        </div>
      </div>
    </article>
  );
};

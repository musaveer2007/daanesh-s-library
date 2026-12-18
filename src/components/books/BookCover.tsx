import React, { useEffect, useState } from 'react';
import { getBookCoverUrl } from '../../assets/media';
import type { Book } from '../../types';

interface BookCoverProps {
  book: Book;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  interactive?: boolean;
}

/**
 * Editorial rectangular 2:3 BookCover component.
 * Renders the actual cover photograph if present at `book.coverImage` or `public/covers/<slug>.jpg`.
 * Falls back cleanly to a publishing-house typographic book jacket so the catalogue
 * remains cohesive and ready for drop-in cover photography later.
 */
export const BookCover: React.FC<BookCoverProps> = ({
  book,
  size = 'md',
  className = '',
  interactive = false,
}) => {
  const shouldShowImage = Boolean(book.coverImage || !book.isDemoRecord);
  const src = shouldShowImage ? getBookCoverUrl(book.slug, book.coverImage) : '';
  const [imgFailed, setImgFailed] = useState(!shouldShowImage);

  useEffect(() => {
    setImgFailed(!shouldShowImage);
  }, [src, shouldShowImage]);

  const titleSizes = {
    xs: 'text-[9px] leading-tight',
    sm: 'text-[11px] leading-snug',
    md: 'text-sm sm:text-[15px] leading-snug',
    lg: 'text-2xl sm:text-3xl leading-tight',
  };

  const authorSizes = {
    xs: 'text-[7px]',
    sm: 'text-[9px]',
    md: 'text-[11px]',
    lg: 'text-base',
  };

  const paddingSizes = {
    xs: 'p-1.5',
    sm: 'p-2.5',
    md: 'p-4 sm:p-5',
    lg: 'p-7 sm:p-10',
  };

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${className}`}
    >
      {!imgFailed && src ? (
        <img
          src={src}
          alt={`${book.title} by ${book.author}`}
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-contain transition-transform duration-500 ease-out ${
            interactive ? 'group-hover:scale-[1.035]' : ''
          }`}
          loading="lazy"
        />
      ) : (
        <div
          style={{ backgroundColor: book.coverStyle.bg, color: book.coverStyle.text }}
          className={`relative flex h-full w-full flex-col justify-between transition-transform duration-500 ease-out ${
            paddingSizes[size]
          } ${interactive ? 'group-hover:scale-[1.03]' : ''}`}
        >
          {/* Subtle physical spine crease */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-2.5 opacity-15"
            style={{
              background:
                'linear-gradient(90deg, rgba(0,0,0,0.45) 0%, rgba(255,255,255,0.2) 55%, transparent 100%)',
            }}
          />

          {/* Top Editorial Rule & Category */}
          <div className="relative z-10 pl-1">
            {size !== 'xs' && (
              <div className="flex items-center justify-between gap-1">
                <span
                  className="truncate font-sans text-[8px] uppercase tracking-[0.16em] opacity-70"
                  style={{ color: book.coverStyle.text }}
                >
                  {book.category}
                </span>
                {book.isDemoRecord && size !== 'sm' && (
                  <span
                    className="border px-1 py-0.5 font-sans text-[7px] uppercase tracking-widest opacity-80"
                    style={{ borderColor: book.coverStyle.accent }}
                  >
                    Demo
                  </span>
                )}
              </div>
            )}
            <div
              className="mt-2 h-px w-8 opacity-60"
              style={{ backgroundColor: book.coverStyle.accent }}
            />
          </div>

          {/* Center Title & Author */}
          <div className="relative z-10 my-auto pl-1">
            <h4 className={`font-serif font-medium tracking-tight ${titleSizes[size]}`}>
              {book.title}
            </h4>
            <p
              className={`mt-2 font-literary italic opacity-85 ${authorSizes[size]}`}
            >
              {book.author}
            </p>
          </div>

          {/* Bottom Publisher Colophon */}
          {size !== 'xs' && (
            <div className="relative z-10 flex items-center justify-between border-t border-current/15 pl-1 pt-2 opacity-65">
              <span className="truncate font-sans text-[8px] uppercase tracking-[0.14em]">
                {book.publisher}
              </span>
              {size === 'lg' && (
                <span className="font-serif text-[10px] tracking-widest">DDL</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

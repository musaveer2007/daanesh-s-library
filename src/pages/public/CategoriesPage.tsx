import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export const CategoriesPage: React.FC = () => {
  const { categories, books } = useLibrary();

  return (
    <div className="bg-canvas pb-24 pt-12 lg:pt-16">
      <div className="editorial-container">
        <header className="border-b border-line pb-10">
          <p className="editorial-label">Subject Directory</p>
          <h1 className="mt-2 font-serif text-4xl text-ink-primary sm:text-5xl">Categories</h1>
          <p className="mt-3 max-w-2xl font-literary text-xl text-ink-secondary">
            Explore Daanesh Durriya&apos;s shelves by genre, discipline, and literary tradition.
          </p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-0 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const catBooks = books.filter(
              (b) => b.category.toLowerCase() === cat.name.toLowerCase()
            );
            return (
              <Link
                key={cat.id}
                to={`/books?category=${encodeURIComponent(cat.name)}`}
                className="group flex flex-col justify-between border-b border-line py-7 transition-colors"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-serif text-2xl text-ink-primary transition-colors group-hover:text-burgundy">
                      {cat.name}
                    </h2>
                    <span className="font-sans text-xs text-ink-muted">
                      {catBooks.length} {catBooks.length === 1 ? 'title' : 'titles'}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between text-[11px] uppercase tracking-editorial text-ink-primary group-hover:text-burgundy">
                  <span>Browse Genre</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

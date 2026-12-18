import React from 'react';
import { Link } from 'react-router-dom';
import { EditorialPortrait } from '../../components/common/EditorialPortrait';
import { Button } from '../../components/common/Button';

const favouriteGenres = [
  'Fiction',
  'Classic Literature',
  'Fantasy',
  'Romance',
  'Mystery & Thriller',
  'Islamic Literature',
  'Personal Development',
];

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-canvas pb-24 pt-12 lg:pt-16">
      <div className="editorial-container">
        {/* Header */}
        <header className="border-b border-line pb-10">
          <p className="editorial-label text-burgundy">About the Curator</p>
          <h1 className="mt-2 max-w-3xl font-serif text-4xl leading-tight text-ink-primary sm:text-5xl">
            Behind Every Collection, There&apos;s a Story.
          </h1>
          <p className="mt-3 max-w-2xl font-literary text-xl text-ink-secondary">
            Meet Daanesh Durriya, the reader and curator behind this personal physical library.
          </p>
        </header>

        {/* Portrait & Biography Placeholder */}
        <section className="grid grid-cols-1 items-start gap-12 border-b border-line py-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <EditorialPortrait
              variant="about"
              caption="Daanesh Durriya — Owner & Curator"
            />
          </div>

          <div className="space-y-8 lg:col-span-7">
            <div>
              <p className="editorial-label">Biography</p>
              <h2 className="mt-2 font-serif text-2xl text-ink-primary">Daanesh Durriya</h2>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-secondary">
                <p>
                  <span className="font-medium text-ink-primary">
                    [Short Biography Placeholder — To be personalized by Daanesh Durriya.]
                  </span>{' '}
                  This section is reserved for Daanesh&apos;s own words introducing herself,
                  her journey as a reader, and how her personal shelves grew into a shared
                  community library.
                </p>
                <p>
                  Every book in this catalogue belongs to her personal physical collection—gathered
                  over time across literary fiction, timeless classics, mystery, fantasy, Islamic
                  scholarship, and thoughtful non-fiction.
                </p>
              </div>
            </div>

            <div className="border-t border-line pt-8">
              <p className="editorial-label">Her Relationship with Reading</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
                Reading has always been more than a pastime—it is a quiet discipline of empathy,
                curiosity, and reflection. From annotated classics and contemporary novels to
                study companions and spiritual works, each shelf reflects a distinct season of
                thought and discovery.
              </p>
            </div>

            <div className="border-t border-line pt-8">
              <p className="editorial-label">Library Philosophy</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
                A great book should never live behind glass. This library exists so physical
                editions can circulate gracefully among readers who treat pages with care—making
                curated, high-quality books accessible to borrow for a week, a fortnight, or a
                month without clutter or haste.
              </p>
            </div>
          </div>
        </section>

        {/* Favourite Genres */}
        <section className="border-b border-line py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="editorial-label">On the Shelves</p>
              <h2 className="mt-2 font-serif text-2xl text-ink-primary">Favourite Genres</h2>
            </div>
            <div className="lg:col-span-8">
              <div className="flex flex-wrap gap-3">
                {favouriteGenres.map((genre) => (
                  <Link
                    key={genre}
                    to={`/books?category=${encodeURIComponent(
                      genre === 'Mystery & Thriller' ? 'Mystery' : genre
                    )}`}
                    className="border border-line bg-surface px-4 py-2.5 font-serif text-sm text-ink-primary transition-colors hover:border-burgundy hover:text-burgundy"
                  >
                    {genre}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Personal Message to Visitors */}
        <section className="pt-16">
          <div className="border border-line bg-beige/55 p-8 sm:p-12 lg:p-16">
            <p className="editorial-label text-burgundy">A Note to Visitors</p>
            <blockquote className="mt-4 max-w-3xl font-literary text-2xl italic leading-relaxed text-ink-primary sm:text-3xl">
              &ldquo;Welcome to my shelves. Browse unhurriedly, pick a title that speaks to you,
              and carry it home for a little while. Every book here holds a universe—and I am
              glad to share it with you.&rdquo;
            </blockquote>
            <p className="mt-6 font-sans text-xs uppercase tracking-editorial text-ink-secondary">
              — Daanesh Durriya
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button to="/books" variant="primary">
                Explore the Library
              </Button>
              <Button to="/journal" variant="outline">
                Read the Journal
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

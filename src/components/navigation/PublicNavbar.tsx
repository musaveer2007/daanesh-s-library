import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLibrary } from '../../context/LibraryContext';

export const PublicNavbar: React.FC = () => {
  const { wishlist } = useLibrary();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [featuresOpen, setFeaturesOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/books?q=${encodeURIComponent(q)}` : '/books');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `font-sans text-[11px] uppercase tracking-nav transition-colors duration-200 ${
      isActive ? 'text-burgundy font-medium' : 'text-ink-primary hover:text-burgundy'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="editorial-container">
        <div className="flex h-16 items-center justify-between gap-4 lg:h-20">
          {/* Left: Library Wordmark */}
          <Link
            to="/"
            className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-ink-primary transition-colors hover:text-burgundy sm:text-xs"
          >
            DAANESH DURRIYA&apos;S LIBRARY
          </Link>

          {/* Centre: Minimal Primary Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/books" className={navLinkClass}>
              Books
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>

            {/* Features Dropdown (Book of the Month & Reading Journal) */}
            <div
              className="relative"
              onMouseEnter={() => setFeaturesOpen(true)}
              onMouseLeave={() => setFeaturesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setFeaturesOpen((v) => !v)}
                className="inline-flex items-center gap-1 font-sans text-[11px] uppercase tracking-nav text-ink-primary transition-colors hover:text-burgundy"
              >
                Features
                <ChevronDown className="h-3 w-3 stroke-[1.5]" />
              </button>

              <AnimatePresence>
                {featuresOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full pt-3"
                  >
                    <div className="w-52 border border-line bg-canvas py-2 shadow-sm">
                      <Link
                        to="/book-of-the-month"
                        onClick={() => setFeaturesOpen(false)}
                        className="block px-4 py-2 text-xs text-ink-primary transition-colors hover:bg-surface hover:text-burgundy"
                      >
                        Book of the Month
                      </Link>
                      <Link
                        to="/journal"
                        onClick={() => setFeaturesOpen(false)}
                        className="block px-4 py-2 text-xs text-ink-primary transition-colors hover:bg-surface hover:text-burgundy"
                      >
                        Reading Journal
                      </Link>
                      <Link
                        to="/contact"
                        onClick={() => setFeaturesOpen(false)}
                        className="block px-4 py-2 text-xs text-ink-primary transition-colors hover:bg-surface hover:text-burgundy"
                      >
                        Contact &amp; Inquiries
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
          </nav>

          {/* Right: Index | Search | Wishlist */}
          <div className="hidden items-center gap-6 lg:flex">
            <NavLink to="/index" className={navLinkClass}>
              Index
            </NavLink>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search catalogue"
              className="inline-flex items-center gap-1.5 font-sans text-[11px] uppercase tracking-nav text-ink-primary transition-colors hover:text-burgundy"
            >
              <Search className="h-3.5 w-3.5 stroke-[1.6]" />
              <span>Search</span>
            </button>

            <Link
              to="/wishlist"
              className="inline-flex items-center gap-1.5 font-sans text-[11px] uppercase tracking-nav text-ink-primary transition-colors hover:text-burgundy"
            >
              <Heart className="h-3.5 w-3.5 stroke-[1.6]" />
              <span>Wishlist</span>
              {wishlist.length > 0 && (
                <span className="text-[10px] text-burgundy">({wishlist.length})</span>
              )}
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-4 lg:hidden">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className="p-1 text-ink-primary hover:text-burgundy"
            >
              <Search className="h-4 w-4 stroke-[1.6]" />
            </button>
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-1 text-ink-primary hover:text-burgundy"
            >
              <Heart className="h-4 w-4 stroke-[1.6]" />
              {wishlist.length > 0 && (
                <span className="absolute -right-1.5 -top-1 text-[9px] font-medium text-burgundy">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="p-1 text-ink-primary hover:text-burgundy"
            >
              {mobileOpen ? (
                <X className="h-5 w-5 stroke-[1.6]" />
              ) : (
                <Menu className="h-5 w-5 stroke-[1.6]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Minimal Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-line bg-surface"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="editorial-container flex items-center gap-3 py-3.5"
            >
              <Search className="h-4 w-4 shrink-0 text-ink-secondary stroke-[1.5]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by book title, author, publisher, or genre..."
                autoFocus
                className="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="submit"
                className="font-sans text-[11px] font-medium uppercase tracking-editorial text-burgundy hover:text-burgundy-dark"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1 text-ink-secondary hover:text-ink-primary"
              >
                <X className="h-4 w-4 stroke-[1.5]" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-line bg-canvas lg:hidden"
          >
            <nav className="editorial-container flex flex-col divide-y divide-line py-2">
              {[
                { label: 'Home', to: '/' },
                { label: 'Explore Books', to: '/books' },
                { label: 'Categories', to: '/categories' },
                { label: 'Book of the Month', to: '/book-of-the-month' },
                { label: 'Reading Journal', to: '/journal' },
                { label: 'About Daanesh', to: '/about' },
                { label: 'Catalogue Index', to: '/index' },
                { label: 'Wishlist', to: '/wishlist' },
                { label: 'Contact', to: '/contact' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="py-3.5 font-sans text-xs uppercase tracking-nav text-ink-primary transition-colors hover:text-burgundy"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

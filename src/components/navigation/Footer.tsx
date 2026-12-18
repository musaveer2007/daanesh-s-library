import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MessageCircle } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { buildWhatsAppUrl } from '../../utils/formatters';

export const Footer: React.FC = () => {
  const { settings } = useLibrary();

  const footerCategories = [
    'Fiction',
    'Romance',
    'Fantasy',
    'Classic Literature',
    'Islamic Literature',
    'Mystery',
    'Thriller',
    'Personal Development',
  ];

  return (
    <footer className="border-t border-line bg-surface">
      <div className="editorial-container py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Library Identity */}
          <div className="space-y-4">
            <Link
              to="/"
              className="block font-sans text-xs font-medium uppercase tracking-[0.18em] text-ink-primary"
            >
              DAANESH DURRIYA&apos;S LIBRARY
            </Link>
            <p className="font-literary text-lg italic text-ink-secondary">
              &ldquo;{settings.tagline}&rdquo;
            </p>
            <p className="text-xs leading-relaxed text-ink-secondary">
              A personal physical book collection thoughtfully catalogued and shared with
              readers who cherish print editions.
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <p className="editorial-label mb-4">Navigation</p>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link to="/books" className="transition-colors hover:text-burgundy">
                  Explore the Library
                </Link>
              </li>
              <li>
                <Link to="/book-of-the-month" className="transition-colors hover:text-burgundy">
                  Book of the Month
                </Link>
              </li>
              <li>
                <Link to="/journal" className="transition-colors hover:text-burgundy">
                  Reading Journal
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-burgundy">
                  About Daanesh
                </Link>
              </li>
              <li>
                <Link to="/index" className="transition-colors hover:text-burgundy">
                  A–Z Catalogue Index
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="transition-colors hover:text-burgundy">
                  Personal Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div>
            <p className="editorial-label mb-4">Categories</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-ink-secondary sm:grid-cols-1">
              {footerCategories.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/books?category=${encodeURIComponent(cat)}`}
                    className="transition-colors hover:text-burgundy"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Instagram */}
          <div className="space-y-4">
            <p className="editorial-label">Contact</p>
            <div className="space-y-2.5 text-sm text-ink-secondary">
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-center gap-2 transition-colors hover:text-burgundy"
              >
                <Mail className="h-4 w-4 stroke-[1.5]" />
                <span>{settings.contactEmail}</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings.contactPhone,
                  "Hello Daanesh, I'd like to inquire about a book from Daanesh Durriya's Library."
                )}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 transition-colors hover:text-burgundy"
              >
                <MessageCircle className="h-4 w-4 stroke-[1.5]" />
                <span>WhatsApp: {settings.contactPhone}</span>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 transition-colors hover:text-burgundy"
              >
                <Instagram className="h-4 w-4 stroke-[1.5]" />
                <span>{settings.instagramHandle}</span>
              </a>
              <p className="pt-1 text-xs leading-relaxed text-ink-muted">
                {settings.pickupHours}
              </p>
            </div>

            <div className="pt-3">
              <Link
                to="/contact"
                className="inline-block border-b border-ink-primary pb-0.5 text-xs uppercase tracking-editorial text-ink-primary transition-colors hover:border-burgundy hover:text-burgundy"
              >
                Send an Inquiry
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} Daanesh Durriya&apos;s Library. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/contact" className="transition-colors hover:text-ink-primary">
              Borrowing Guidelines
            </Link>
            <Link to="/admin" className="transition-colors hover:text-burgundy">
              Curator Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

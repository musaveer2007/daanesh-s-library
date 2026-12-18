import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useScrollToTop } from '../hooks/useScrollToTop';

export const AuthLayout: React.FC = () => {
  useScrollToTop();
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line">
        <div className="editorial-container flex h-16 items-center justify-between">
          <Link
            to="/"
            className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-ink-primary hover:text-burgundy"
          >
            DAANESH DURRIYA&apos;S LIBRARY
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-nav text-ink-secondary transition-colors hover:text-ink-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Library</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-14 sm:py-20">
        <div className="w-full max-w-md border border-line bg-canvas p-7 sm:p-10">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-line py-6 text-center text-xs text-ink-muted">
        &copy; {new Date().getFullYear()} Daanesh Durriya&apos;s Library — Every Book Holds a Universe.
      </footer>
    </div>
  );
};

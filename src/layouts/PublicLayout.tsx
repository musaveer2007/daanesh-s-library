import React from 'react';
import { Outlet } from 'react-router-dom';
import { PublicNavbar } from '../components/navigation/PublicNavbar';
import { Footer } from '../components/navigation/Footer';
import { useScrollToTop } from '../hooks/useScrollToTop';

export const PublicLayout: React.FC = () => {
  useScrollToTop();
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink-primary">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

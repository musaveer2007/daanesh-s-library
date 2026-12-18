import React, { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  ClipboardList,
  CreditCard,
  Feather,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusSquare,
  RotateCcw,
  Settings,
  Users,
  X,
  BookMarked,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import { useScrollToTop } from '../hooks/useScrollToTop';

const adminLinks = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Books', to: '/admin/books', icon: BookOpen, end: true },
  { label: 'Add Book', to: '/admin/books/new', icon: PlusSquare, end: false },
  { label: 'Categories', to: '/admin/categories', icon: FolderOpen, end: false },
  { label: 'Rental Requests', to: '/admin/requests', icon: ClipboardList, end: false },
  { label: 'Active Rentals', to: '/admin/rentals', icon: BookMarked, end: false },
  { label: 'Returns', to: '/admin/returns', icon: RotateCcw, end: false },
  { label: 'Customers', to: '/admin/customers', icon: Users, end: false },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard, end: false },
  { label: 'Reading Journal', to: '/admin/journal', icon: Feather, end: false },
  { label: 'Settings', to: '/admin/settings', icon: Settings, end: false },
];

export const AdminLayout: React.FC = () => {
  useScrollToTop();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { rentals, adminUser, authLoading, adminLogout } = useLibrary();
  const navigate = useNavigate();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-xs uppercase tracking-editorial text-ink-secondary">
        Verifying administrator access...
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await adminLogout();
    navigate('/admin/login', { replace: true });
  };

  const pendingCount = rentals.filter((r) => r.status === 'Pending Approval').length;

  const renderLinks = (onNavigate?: () => void) => (
    <nav className="space-y-1 px-3 py-4" aria-label="Admin sidebar">
      {adminLinks.map(({ label, to, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center justify-between px-3 py-2.5 text-xs uppercase tracking-nav transition-colors ${
              isActive
                ? 'bg-canvas font-medium text-burgundy border-l-2 border-burgundy'
                : 'text-ink-secondary hover:bg-canvas/70 hover:text-ink-primary border-l-2 border-transparent'
            }`
          }
        >
          <span className="flex items-center gap-2.5">
            <Icon className="h-4 w-4 stroke-[1.5]" />
            <span>{label}</span>
          </span>
          {label === 'Rental Requests' && pendingCount > 0 && (
            <span className="bg-burgundy px-1.5 py-0.5 text-[10px] font-medium text-white">
              {pendingCount}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-ink-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:flex lg:flex-col">
        <div className="border-b border-line px-6 py-6">
          <p className="font-sans text-[10px] uppercase tracking-editorial text-burgundy">
            Curator Desk
          </p>
          <Link
            to="/admin"
            className="mt-1 block font-serif text-lg leading-snug text-ink-primary"
          >
            Daanesh Durriya&apos;s Library
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto">{renderLinks()}</div>

        <div className="border-t border-line p-4">
          <Link
            to="/"
            className="flex items-center justify-between border border-line bg-canvas px-3.5 py-2.5 text-[11px] uppercase tracking-nav text-ink-primary transition-colors hover:border-burgundy hover:text-burgundy"
          >
            <span>View Public Library</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/35 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="flex h-full w-72 flex-col bg-surface shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <p className="font-sans text-[10px] uppercase tracking-editorial text-burgundy">
                  Curator Desk
                </p>
                <p className="font-serif text-base text-ink-primary">Admin Interface</p>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="p-1 text-ink-secondary hover:text-ink-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderLinks(() => setSidebarOpen(false))}
            </div>
            <div className="border-t border-line p-4">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center justify-between border border-line bg-canvas px-3.5 py-2.5 text-[11px] uppercase tracking-nav text-ink-primary"
              >
                <span>View Public Library</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-canvas/95 px-5 backdrop-blur-sm sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="p-1 text-ink-primary lg:hidden"
            >
              <Menu className="h-5 w-5 stroke-[1.6]" />
            </button>
            <span className="font-sans text-[11px] uppercase tracking-editorial text-ink-secondary">
              Administration
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs">
            <Link
              to="/books"
              className="hidden text-ink-secondary transition-colors hover:text-burgundy sm:inline"
            >
              Catalogue
            </Link>
            <span className="h-3.5 w-px bg-line hidden sm:inline-block" />
            <span className="font-medium text-ink-primary">{adminUser.fullName}</span>
            <span className="h-3.5 w-px bg-line" />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-nav text-ink-secondary transition-colors hover:text-burgundy"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

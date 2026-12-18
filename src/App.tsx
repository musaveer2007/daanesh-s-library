import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LibraryProvider } from './context/LibraryContext';
import { Toast } from './components/common/Toast';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { ExploreBooksPage } from './pages/public/ExploreBooksPage';
import { BookDetailsPage } from './pages/public/BookDetailsPage';
import { CategoriesPage } from './pages/public/CategoriesPage';
import { AboutPage } from './pages/public/AboutPage';
import { ReadingJournalPage } from './pages/public/ReadingJournalPage';
import { JournalArticlePage } from './pages/public/JournalArticlePage';
import { BookOfTheMonthPage } from './pages/public/BookOfTheMonthPage';
import { WishlistPage } from './pages/public/WishlistPage';
import { ContactPage } from './pages/public/ContactPage';
import { IndexPage } from './pages/public/IndexPage';

// Admin Auth & Dashboard Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { ManageBooksPage } from './pages/admin/ManageBooksPage';
import { AddBookPage } from './pages/admin/AddBookPage';
import { EditBookPage } from './pages/admin/EditBookPage';
import { ManageCategoriesPage } from './pages/admin/ManageCategoriesPage';
import { RentalRequestsPage } from './pages/admin/RentalRequestsPage';
import { ActiveRentalsPage } from './pages/admin/ActiveRentalsPage';
import { ReturnsManagementPage } from './pages/admin/ReturnsManagementPage';
import { CustomerManagementPage } from './pages/admin/CustomerManagementPage';
import { PaymentsPage } from './pages/admin/PaymentsPage';
import { JournalManagementPage } from './pages/admin/JournalManagementPage';
import { WebsiteSettingsPage } from './pages/admin/WebsiteSettingsPage';

export const App: React.FC = () => {
  return (
    <LibraryProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Editorial Website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/books" element={<ExploreBooksPage />} />
            <Route path="/books/:slug" element={<BookDetailsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/journal" element={<ReadingJournalPage />} />
            <Route path="/journal/:slug" element={<JournalArticlePage />} />
            <Route path="/book-of-the-month" element={<BookOfTheMonthPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/index" element={<IndexPage />} />
          </Route>

          {/* Separate Administrator Authentication */}
          <Route element={<AuthLayout />}>
            <Route path="/admin/login" element={<AdminLoginPage />} />
          </Route>

          {/* Protected Administration Interface */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="books" element={<ManageBooksPage />} />
            <Route path="books/new" element={<AddBookPage />} />
            <Route path="books/:id/edit" element={<EditBookPage />} />
            <Route path="categories" element={<ManageCategoriesPage />} />
            <Route path="requests" element={<RentalRequestsPage />} />
            <Route path="rentals" element={<ActiveRentalsPage />} />
            <Route path="returns" element={<ReturnsManagementPage />} />
            <Route path="customers" element={<CustomerManagementPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="journal" element={<JournalManagementPage />} />
            <Route path="settings" element={<WebsiteSettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </BrowserRouter>
    </LibraryProvider>
  );
};

export default App;

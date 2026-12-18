import React from 'react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { formatDate, formatINR } from '../../utils/formatters';

export const AdminOverviewPage: React.FC = () => {
  const { books, rentals, customers, payments } = useLibrary();

  const totalBooks = books.length;
  const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const availableBooks = books.reduce((sum, b) => sum + b.availableCopies, 0);
  const currentlyRented = rentals.filter(
    (r) => r.status === 'Active' || r.status === 'Overdue'
  ).length;
  const pendingRequests = rentals.filter((r) => r.status === 'Pending Approval').length;
  const activeCustomers = customers.filter((c) => c.status === 'Active').length;
  const overdueBooks = rentals.filter((r) => r.status === 'Overdue').length;
  const rentalRevenue = payments
    .filter((p) => p.paymentStatus === 'Paid')
    .reduce((sum, p) => sum + p.rentalFee, 0);

  const stats = [
    { label: 'Total Books', value: totalBooks },
    { label: 'Total Copies', value: totalCopies },
    { label: 'Available Books', value: availableBooks },
    { label: 'Currently Rented', value: currentlyRented },
    { label: 'Pending Requests', value: pendingRequests, highlight: pendingRequests > 0 },
    { label: 'Active Customers', value: activeCustomers },
    { label: 'Overdue Books', value: overdueBooks, highlight: overdueBooks > 0 },
    { label: 'Rental Revenue', value: formatINR(rentalRevenue) },
  ];

  const recentRequests = rentals
    .filter((r) => r.status === 'Pending Approval')
    .slice(0, 5);

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="editorial-label text-burgundy">Library Operations</p>
          <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Admin Overview</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button to="/admin/books/new" variant="primary" size="sm">
            Add New Book
          </Button>
          <Button to="/admin/requests" variant="outline" size="sm">
            Review Requests
          </Button>
        </div>
      </div>

      {/* Minimal 8-Metric Overview Grid */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`border p-5 ${
              stat.highlight ? 'border-burgundy/35 bg-burgundy-light/30' : 'border-line bg-surface'
            }`}
          >
            <p className="editorial-label">{stat.label}</p>
            <p
              className={`mt-2.5 font-serif text-3xl ${
                stat.highlight ? 'text-burgundy' : 'text-ink-primary'
              }`}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Pending Rental Requests Table */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl text-ink-primary">Pending Rental Requests</h2>
          <Link
            to="/admin/requests"
            className="text-xs uppercase tracking-nav text-burgundy hover:underline"
          >
            Manage All
          </Link>
        </div>

        {recentRequests.length > 0 ? (
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-editorial text-ink-secondary">
                  <th className="px-4 py-3 font-medium">Ref</th>
                  <th className="px-4 py-3 font-medium">Reader</th>
                  <th className="px-4 py-3 font-medium">Book</th>
                  <th className="px-4 py-3 font-medium">Duration</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentRequests.map((req) => {
                  const book = books.find((b) => b.id === req.bookId);
                  return (
                    <tr key={req.id} className="hover:bg-surface/40">
                      <td className="px-4 py-3 text-xs text-ink-muted">{req.referenceCode}</td>
                      <td className="px-4 py-3 font-medium text-ink-primary">
                        {req.customerName}
                      </td>
                      <td className="px-4 py-3 text-ink-primary">{book?.title}</td>
                      <td className="px-4 py-3 text-xs text-ink-secondary">
                        {req.durationDays} Days ({req.deliveryMethod})
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-secondary">
                        {formatDate(req.requestDate)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="border border-line bg-surface px-6 py-8 text-center text-sm text-ink-secondary">
            No pending rental requests awaiting review.
          </div>
        )}
      </section>
    </div>
  );
};

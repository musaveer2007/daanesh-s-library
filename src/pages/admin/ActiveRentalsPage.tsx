import React from 'react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

export const ActiveRentalsPage: React.FC = () => {
  const { rentals, books } = useLibrary();

  const active = rentals.filter((r) => r.status === 'Active' || r.status === 'Overdue');

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="editorial-label">Circulation</p>
          <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Active Rentals</h1>
        </div>
        <Link
          to="/admin/returns"
          className="text-xs uppercase tracking-editorial text-burgundy hover:underline"
        >
          Go to Returns Management &rarr;
        </Link>
      </div>

      {active.length > 0 ? (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-editorial text-ink-secondary">
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Book</th>
                <th className="px-4 py-3 font-medium">Borrower</th>
                <th className="px-4 py-3 font-medium">Rental Date</th>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {active.map((r) => {
                const book = books.find((b) => b.id === r.bookId);
                return (
                  <tr key={r.id} className="hover:bg-surface/40">
                    <td className="px-4 py-3.5 text-xs text-ink-muted">{r.referenceCode}</td>
                    <td className="px-4 py-3.5 font-serif text-base text-ink-primary">
                      {book?.title}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink-primary">{r.customerName}</p>
                      <p className="text-xs text-ink-secondary">{r.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-secondary">
                      {formatDate(r.rentalDate)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-ink-primary">
                      {formatDate(r.expectedReturnDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No books currently on loan"
          description="Approved rentals will appear here until they are recorded as returned."
        />
      )}
    </div>
  );
};

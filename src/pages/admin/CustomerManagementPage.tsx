import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export const CustomerManagementPage: React.FC = () => {
  const { customers, rentals } = useLibrary();
  const [query, setQuery] = useState('');

  const readers = customers.filter((c) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-line pb-6">
        <p className="editorial-label">Membership Directory</p>
        <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Customer Management</h1>
      </div>

      <div className="relative max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search reader name or email..."
          className="editorial-input pl-9"
        />
      </div>

      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-editorial text-ink-secondary">
              <th className="px-4 py-3 font-medium">Reader</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Active Loans</th>
              <th className="px-4 py-3 font-medium">Total Borrowed</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {readers.map((c) => {
              const userRentals = rentals.filter((r) => r.customerId === c.id);
              const activeCount = userRentals.filter(
                (r) => r.status === 'Active' || r.status === 'Overdue'
              ).length;
              return (
                <tr key={c.id} className="hover:bg-surface/40">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-ink-primary">{c.fullName}</p>
                    <p className="text-xs text-ink-secondary">{c.address || 'No address saved'}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-secondary">
                    <div>{c.email}</div>
                    <div className="mt-0.5 text-ink-muted">{c.phone}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-secondary">
                    {formatDate(c.joinedAt)}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-ink-primary">
                    {activeCount}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-ink-secondary">
                    {userRentals.length}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

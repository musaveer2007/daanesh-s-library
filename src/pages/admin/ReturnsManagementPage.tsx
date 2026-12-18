import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import type { BookCondition, RentalRecord } from '../../types';
import { formatDate } from '../../utils/formatters';

export const ReturnsManagementPage: React.FC = () => {
  const { rentals, books, markRentalReturned } = useLibrary();
  const [returnTarget, setReturnTarget] = useState<RentalRecord | null>(null);
  const [returnCondition, setReturnCondition] = useState<BookCondition>('Very Good');

  const activeLoans = rentals.filter((r) => r.status === 'Active' || r.status === 'Overdue');
  const recentReturns = rentals.filter((r) => r.status === 'Returned');

  const handleConfirmReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTarget) return;
    markRentalReturned(returnTarget.id, returnCondition);
    setReturnTarget(null);
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-line pb-6">
        <p className="editorial-label text-burgundy">Check-In Desk</p>
        <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Returns Management</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Record returned copies, log physical condition, and queue refundable deposits.
        </p>
      </div>

      {/* Active Rentals Eligible for Return */}
      <section>
        <h2 className="mb-4 font-serif text-xl text-ink-primary">Awaiting Return</h2>
        {activeLoans.length > 0 ? (
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-editorial text-ink-secondary">
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Book</th>
                  <th className="px-4 py-3 font-medium">Reader</th>
                  <th className="px-4 py-3 font-medium">Due Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {activeLoans.map((r) => {
                  const book = books.find((b) => b.id === r.bookId);
                  return (
                    <tr key={r.id} className="hover:bg-surface/40">
                      <td className="px-4 py-3.5 text-xs text-ink-muted">{r.referenceCode}</td>
                      <td className="px-4 py-3.5 font-serif text-base text-ink-primary">
                        {book?.title}
                      </td>
                      <td className="px-4 py-3.5 text-ink-primary">{r.customerName}</td>
                      <td className="px-4 py-3.5 text-xs text-ink-secondary">
                        {formatDate(r.expectedReturnDate)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setReturnCondition('Very Good');
                            setReturnTarget(r);
                          }}
                        >
                          Record Return
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No active loans awaiting return"
            description="All checked-out editions have been returned."
          />
        )}
      </section>

      {/* Completed Returns */}
      <section>
        <h2 className="mb-4 font-serif text-xl text-ink-primary">Completed Returns</h2>
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-editorial text-ink-secondary">
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Book</th>
                <th className="px-4 py-3 font-medium">Reader</th>
                <th className="px-4 py-3 font-medium">Returned On</th>
                <th className="px-4 py-3 font-medium">Condition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {recentReturns.map((r) => {
                const book = books.find((b) => b.id === r.bookId);
                return (
                  <tr key={r.id}>
                    <td className="px-4 py-3 text-xs text-ink-muted">{r.referenceCode}</td>
                    <td className="px-4 py-3 font-serif text-base text-ink-primary">
                      {book?.title}
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">{r.customerName}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      {formatDate(r.actualReturnDate)}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-primary">
                      {r.returnCondition || 'Very Good'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={Boolean(returnTarget)}
        onClose={() => setReturnTarget(null)}
        title="Record Book Return"
        subtitle={returnTarget?.referenceCode}
      >
        <form onSubmit={handleConfirmReturn} className="space-y-5">
          <p className="text-sm text-ink-secondary">
            Confirm physical receipt of the book from{' '}
            <strong className="text-ink-primary">{returnTarget?.customerName}</strong>. This will
            restore copy availability and queue the security deposit for refund.
          </p>

          <div>
            <label htmlFor="ret-cond" className="editorial-label block">
              Condition Upon Return
            </label>
            <select
              id="ret-cond"
              value={returnCondition}
              onChange={(e) => setReturnCondition(e.target.value as BookCondition)}
              className="editorial-select mt-2"
            >
              <option value="Like New">Like New</option>
              <option value="Very Good">Very Good</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" variant="primary" size="sm" fullWidth>
              Confirm Return
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              fullWidth
              onClick={() => setReturnTarget(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

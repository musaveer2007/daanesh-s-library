import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import type { RentalRecord } from '../../types';
import { formatDate, formatINR } from '../../utils/formatters';

export const RentalRequestsPage: React.FC = () => {
  const { rentals, books, approveRental, rejectRental } = useLibrary();
  const [selectedRequest, setSelectedRequest] = useState<RentalRecord | null>(null);

  const pendingRequests = rentals.filter((r) => r.status === 'Pending Approval');
  const processedRequests = rentals.filter(
    (r) => r.status === 'Rejected' || r.status === 'Approved'
  );

  const selectedBook = selectedRequest
    ? books.find((b) => b.id === selectedRequest.bookId)
    : undefined;

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-6">
        <p className="editorial-label text-burgundy">Approvals</p>
        <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Rental Requests</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Review incoming borrowing requests, verify delivery preference, and approve or decline.
        </p>
      </div>

      {pendingRequests.length > 0 ? (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-editorial text-ink-secondary">
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Book</th>
                <th className="px-4 py-3 font-medium">Duration &amp; Delivery</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {pendingRequests.map((req) => {
                const book = books.find((b) => b.id === req.bookId);
                return (
                  <tr key={req.id} className="hover:bg-surface/40">
                    <td className="px-4 py-3.5 text-xs text-ink-muted">
                      <div>{req.referenceCode}</div>
                      <div className="mt-0.5 text-[10px]">{formatDate(req.requestDate)}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink-primary">{req.customerName}</p>
                      <p className="text-xs text-ink-secondary">{req.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3.5 font-serif text-base text-ink-primary">
                      {book?.title}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-secondary">
                      <span className="text-ink-primary">{req.durationDays} Days</span> &bull;{' '}
                      {req.deliveryMethod}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-ink-primary">
                      {formatINR(req.totalPayable)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedRequest(req)}
                        >
                          View
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => approveRental(req.id)}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => rejectRental(req.id)}
                        >
                          Reject
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="All rental requests reviewed"
          description="There are no pending rental requests awaiting your approval."
        />
      )}

      {processedRequests.length > 0 && (
        <section className="pt-4">
          <h2 className="mb-3 font-serif text-xl text-ink-primary">Recently Declined</h2>
          <div className="divide-y divide-line border border-line">
            {processedRequests.map((req) => {
              const book = books.find((b) => b.id === req.bookId);
              return (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                >
                  <div>
                    <span className="font-medium text-ink-primary">{req.customerName}</span> —{' '}
                    <span className="text-ink-secondary">{book?.title}</span>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* View Request Modal */}
      <Modal
        open={Boolean(selectedRequest)}
        onClose={() => setSelectedRequest(null)}
        title="Rental Request Details"
        subtitle={selectedRequest?.referenceCode}
      >
        {selectedRequest && (
          <div className="space-y-4 text-sm">
            <div className="border-b border-line pb-4">
              <p className="editorial-label">Requested Edition</p>
              <p className="mt-1 font-serif text-xl text-ink-primary">{selectedBook?.title}</p>
              <p className="text-xs text-ink-secondary">{selectedBook?.author}</p>
            </div>

            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="editorial-label">Customer</dt>
                <dd className="mt-1 text-ink-primary">{selectedRequest.customerName}</dd>
              </div>
              <div>
                <dt className="editorial-label">Phone</dt>
                <dd className="mt-1 text-ink-primary">{selectedRequest.customerPhone}</dd>
              </div>
              <div>
                <dt className="editorial-label">Duration</dt>
                <dd className="mt-1 text-ink-primary">{selectedRequest.durationDays} Days</dd>
              </div>
              <div>
                <dt className="editorial-label">Delivery</dt>
                <dd className="mt-1 text-ink-primary">{selectedRequest.deliveryMethod}</dd>
              </div>
            </dl>

            {selectedRequest.deliveryAddress && (
              <div>
                <p className="editorial-label">Delivery Address</p>
                <p className="mt-1 text-ink-secondary">{selectedRequest.deliveryAddress}</p>
              </div>
            )}

            {selectedRequest.notes && (
              <div>
                <p className="editorial-label">Reader Note</p>
                <p className="mt-1 italic text-ink-secondary">&ldquo;{selectedRequest.notes}&rdquo;</p>
              </div>
            )}

            <div className="space-y-1.5 border-t border-line pt-4">
              <div className="flex justify-between text-xs text-ink-secondary">
                <span>Rental Fee</span>
                <span>{formatINR(selectedRequest.rentalFee)}</span>
              </div>
              <div className="flex justify-between text-xs text-ink-secondary">
                <span>Delivery Fee</span>
                <span>{formatINR(selectedRequest.deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-xs text-ink-secondary">
                <span>Refundable Deposit</span>
                <span>{formatINR(selectedRequest.securityDeposit)}</span>
              </div>
              <div className="flex justify-between pt-2 font-medium text-ink-primary">
                <span>Total Payable</span>
                <span className="text-burgundy">{formatINR(selectedRequest.totalPayable)}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => {
                  approveRental(selectedRequest.id);
                  setSelectedRequest(null);
                }}
              >
                Approve Request
              </Button>
              <Button
                variant="danger"
                size="sm"
                fullWidth
                onClick={() => {
                  rejectRental(selectedRequest.id);
                  setSelectedRequest(null);
                }}
              >
                Reject
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

import React from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { formatINR } from '../../utils/formatters';

export const PaymentsPage: React.FC = () => {
  const { payments, markPaymentPaid, markDepositRefunded } = useLibrary();

  const totalFeesCollected = payments
    .filter((p) => p.paymentStatus === 'Paid')
    .reduce((sum, p) => sum + p.rentalFee, 0);
  const depositsHeld = payments
    .filter((p) => p.refundStatus === 'Held' || p.refundStatus === 'Pending Refund')
    .reduce((sum, p) => sum + p.securityDeposit, 0);
  const depositsRefunded = payments
    .filter((p) => p.refundStatus === 'Refunded')
    .reduce((sum, p) => sum + p.securityDeposit, 0);

  return (
    <div className="space-y-8">
      <div className="border-b border-line pb-6">
        <p className="editorial-label">Financial Ledger</p>
        <h1 className="mt-1.5 font-serif text-3xl text-ink-primary">Payments &amp; Deposits</h1>
      </div>

      {/* Minimal Summary Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-line bg-surface p-5">
          <p className="editorial-label">Rental Fees Collected</p>
          <p className="mt-2 font-serif text-3xl text-ink-primary">
            {formatINR(totalFeesCollected)}
          </p>
        </div>
        <div className="border border-line bg-surface p-5">
          <p className="editorial-label">Deposits Currently Held</p>
          <p className="mt-2 font-serif text-3xl text-ink-primary">
            {formatINR(depositsHeld)}
          </p>
        </div>
        <div className="border border-line bg-surface p-5">
          <p className="editorial-label">Deposits Refunded</p>
          <p className="mt-2 font-serif text-3xl text-ink-primary">
            {formatINR(depositsRefunded)}
          </p>
        </div>
      </div>

      {/* Payments Table */}
      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-[11px] uppercase tracking-editorial text-ink-secondary">
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">Reader &amp; Book</th>
              <th className="px-4 py-3 font-medium">Rental Fee</th>
              <th className="px-4 py-3 font-medium">Deposit</th>
              <th className="px-4 py-3 font-medium">Payment Status</th>
              <th className="px-4 py-3 font-medium">Refund Status</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {payments.map((p) => (
              <tr key={p.id} className="hover:bg-surface/40">
                <td className="px-4 py-3.5 text-xs text-ink-muted">
                  <div>{p.referenceCode}</div>
                  <div className="mt-0.5 text-[10px]">{p.method}</div>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium text-ink-primary">{p.customerName}</p>
                  <p className="text-xs text-ink-secondary">{p.bookTitle}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-primary">
                  {formatINR(p.rentalFee)}
                  {p.deliveryFee > 0 && (
                    <span className="block text-[10px] text-ink-muted">
                      +{formatINR(p.deliveryFee)} delivery
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-primary">
                  {formatINR(p.securityDeposit)}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={p.paymentStatus} />
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={p.refundStatus} />
                </td>
                <td className="px-4 py-3.5 text-right">
                  {p.paymentStatus === 'Pending' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => markPaymentPaid(p.id)}
                    >
                      Mark Paid
                    </Button>
                  ) : p.refundStatus === 'Held' || p.refundStatus === 'Pending Refund' ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => markDepositRefunded(p.id)}
                    >
                      Refund Deposit
                    </Button>
                  ) : (
                    <span className="text-xs text-ink-muted">Settled</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

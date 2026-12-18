import React from 'react';

interface StatusBadgeProps {
  status: string;
  subtle?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, subtle = false }) => {
  const normalized = status.toLowerCase();

  let dotColor = 'bg-ink-secondary';
  let textColor = 'text-ink-secondary';
  let borderColor = 'border-line';
  let bgColor = 'bg-surface';

  if (
    normalized === 'available' ||
    normalized === 'active' ||
    normalized === 'paid' ||
    normalized === 'refunded' ||
    normalized === 'published' ||
    normalized === 'approved' ||
    normalized === 'returned'
  ) {
    dotColor = 'bg-emerald-700';
    textColor = 'text-emerald-900';
    borderColor = 'border-emerald-200';
    bgColor = 'bg-emerald-50/60';
  } else if (
    normalized.includes('pending') ||
    normalized === 'held' ||
    normalized === 'reserved' ||
    normalized === 'draft'
  ) {
    dotColor = 'bg-amber-700';
    textColor = 'text-amber-900';
    borderColor = 'border-amber-200';
    bgColor = 'bg-amber-50/60';
  } else if (
    normalized.includes('loan') ||
    normalized === 'overdue' ||
    normalized === 'rejected' ||
    normalized === 'suspended'
  ) {
    dotColor = 'bg-burgundy';
    textColor = 'text-burgundy';
    borderColor = 'border-burgundy/25';
    bgColor = 'bg-burgundy-light/60';
  }

  if (subtle) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-sans text-ink-secondary">
        <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium tracking-wide ${borderColor} ${bgColor} ${textColor}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      <span>{status}</span>
    </span>
  );
};

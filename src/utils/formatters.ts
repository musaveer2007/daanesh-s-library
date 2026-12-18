export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function calculateRentalFee(basePrice: number, multiplier: number): number {
  return Math.round((basePrice * multiplier) / 5) * 5;
}

export function addDays(dateIso: string, days: number): string {
  const d = new Date(dateIso);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function getDaysRemaining(expectedReturnDate?: string): number | null {
  if (!expectedReturnDate) return null;
  const now = new Date();
  const target = new Date(expectedReturnDate);
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function buildWhatsAppUrl(phone: string, message = ''): string {
  const digits = phone.replace(/[^0-9]/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const encoded = message ? `?text=${encodeURIComponent(message)}` : '';
  return normalized ? `https://wa.me/${normalized}${encoded}` : `https://wa.me/${encoded}`;
}

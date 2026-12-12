const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

const dateTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/** 150000 → "₹1,50,000.00" */
export function formatPrice(amount: number): string {
  return rupees.format(amount);
}

/** ISO string → "14 Dec 2026, 7:30 pm" (in the viewer's time zone). */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

/** ISO string → value for an <input type="datetime-local"> (local time, no seconds). */
export function toDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

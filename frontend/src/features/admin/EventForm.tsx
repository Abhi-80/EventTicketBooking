import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { Field, FormError, inputClass } from '../../components/Field';
import { toDateTimeLocal } from '../../lib/format';
import { CATEGORIES, type Category, type Event } from '../../lib/types';

export interface EventFormValues {
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  price: number;
  seatsAvailable?: number;
}

/**
 * Slide-over form for creating or editing an event. Seats are asked for
 * only when creating; afterwards they change through "Add seats" only.
 */
export function EventForm({
  initial,
  onSubmit,
  onClose,
}: {
  initial?: Event;
  onSubmit: (values: EventFormValues) => Promise<void>;
  onClose: () => void;
}) {
  const editing = Boolean(initial);
  const [code, setCode] = useState(initial?.code ?? '');
  const [name, setName] = useState(initial?.name ?? '');
  const [venue, setVenue] = useState(initial?.venue ?? '');
  const [category, setCategory] = useState<Category>(initial?.category ?? 'concert');
  const [startsAt, setStartsAt] = useState(initial ? toDateTimeLocal(initial.startsAt) : '');
  const [price, setPrice] = useState(initial ? String(initial.price) : '');
  const [seats, setSeats] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit({
        code: code.trim(),
        name: name.trim(),
        venue: venue.trim(),
        category,
        startsAt: new Date(startsAt).toISOString(),
        price: Number(price),
        ...(editing ? {} : { seatsAvailable: Number(seats) }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the event. Try again.');
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/40" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-title"
        className="h-full w-full max-w-md overflow-y-auto border-l border-line bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="event-form-title" className="text-xl font-extrabold tracking-tight">
          {editing ? 'Edit event' : 'New event'}
        </h2>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Event code" htmlFor="code" hint="Unique, e.g. CONC-003.">
            <input id="code" autoFocus required maxLength={40} className={inputClass} value={code} onChange={(e) => setCode(e.target.value)} />
          </Field>
          <Field label="Name" htmlFor="name">
            <input id="name" required maxLength={120} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Venue" htmlFor="venue">
            <input id="venue" required maxLength={120} className={inputClass} value={venue} onChange={(e) => setVenue(e.target.value)} />
          </Field>
          <Field label="Category" htmlFor="category">
            <select id="category" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c[0].toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date and time" htmlFor="startsAt">
            <input id="startsAt" type="datetime-local" required className={inputClass} value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
          </Field>
          <Field label="Ticket price (₹)" htmlFor="price">
            <input id="price" type="number" min={0} step="0.01" required className={inputClass} value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          {!editing && (
            <Field label="Seats available" htmlFor="seats" hint="You can add more seats later.">
              <input id="seats" type="number" min={0} step={1} required className={inputClass} value={seats} onChange={(e) => setSeats(e.target.value)} />
            </Field>
          )}
          <FormError message={error} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : editing ? 'Save changes' : 'Create event'}
            </Button>
          </div>
        </form>
      </aside>
    </div>
  );
}

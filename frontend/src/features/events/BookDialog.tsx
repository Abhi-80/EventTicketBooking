import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { Field, FormError, inputClass } from '../../components/Field';
import { Modal } from '../../components/Modal';
import { api } from '../../lib/api';
import { formatPrice } from '../../lib/format';
import type { Booking, Event } from '../../lib/types';

/** Pick how many seats to book for one event; the total updates as you type. */
export function BookDialog({
  event,
  onClose,
  onBooked,
}: {
  event: Event;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= event.seatsAvailable;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(null);
    try {
      onBooked(await api.post<Booking>(`/events/${event.id}/book`, { tickets }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not book. Try again.');
      setBusy(false);
    }
  }

  return (
    <Modal title="Book seats" onClose={onClose}>
      <p className="text-sm text-moss">
        {event.name} — {event.seatsAvailable} seats left at {formatPrice(event.price)} each.
      </p>
      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        <Field label="Number of seats" htmlFor="tickets" hint={`Between 1 and ${event.seatsAvailable}.`}>
          <input
            id="tickets"
            type="number"
            min={1}
            max={event.seatsAvailable}
            step={1}
            required
            className={inputClass}
            value={tickets}
            onChange={(e) => setTickets(e.target.valueAsNumber)}
          />
        </Field>
        <div className="flex items-center justify-between rounded-lg bg-paper px-4 py-3">
          <span className="text-sm text-moss">Total</span>
          <span className="text-lg font-extrabold">{formatPrice(valid ? event.price * tickets : 0)}</span>
        </div>
        <FormError message={error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!valid || busy}>
            {busy ? 'Booking…' : 'Confirm booking'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

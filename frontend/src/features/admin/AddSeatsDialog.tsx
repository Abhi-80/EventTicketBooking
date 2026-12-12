import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { Field, FormError, inputClass } from '../../components/Field';
import { Modal } from '../../components/Modal';
import { api } from '../../lib/api';
import type { Event } from '../../lib/types';

export function AddSeatsDialog({ event, onClose, onAdded }: { event: Event; onClose: () => void; onAdded: (event: Event, added: number) => void }) {
  const [seats, setSeats] = useState(10);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const valid = Number.isInteger(seats) && seats >= 1;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(null);
    try {
      onAdded(await api.post<Event>(`/events/${event.id}/add-seats`, { seats }), seats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add seats. Try again.');
      setBusy(false);
    }
  }

  return (
    <Modal title="Add seats" onClose={onClose}>
      <p className="text-sm text-moss">
        {event.name} currently has {event.seatsAvailable} seats available.
      </p>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <Field label="Seats to add" htmlFor="seats">
          <input id="seats" type="number" min={1} step={1} required className={inputClass} value={seats} onChange={(e) => setSeats(e.target.valueAsNumber)} />
        </Field>
        <FormError message={error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!valid || busy}>
            {busy ? 'Adding…' : 'Add seats'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

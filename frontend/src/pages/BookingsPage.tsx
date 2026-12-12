import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { BookingCard } from '../features/bookings/BookingCard';
import { api } from '../lib/api';
import type { Booking } from '../lib/types';

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setBookings(await api.get<Booking[]>('/bookings/me'));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your bookings.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function cancel(booking: Booking) {
    if (!window.confirm(`Cancel ${booking.tickets} ${booking.tickets === 1 ? 'seat' : 'seats'} for ${booking.event.name}?`)) return;
    try {
      await api.post(`/bookings/${booking.id}/cancel`);
      setNotice(`Cancelled your booking for ${booking.event.name}. The seats are available again.`);
      setError(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel. Try again.');
    }
  }

  return (
    <>
      <PageHeader title="My bookings" subtitle="Everything you have booked, newest first." />

      {notice && (
        <div role="status" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-mint bg-mint px-4 py-3 text-sm text-forest">
          <span>{notice}</span>
          <Button variant="ghost" onClick={() => setNotice(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="mb-5 rounded-xl border border-ember/20 bg-ember-soft px-4 py-3 text-sm text-ember">
          {error}
        </p>
      )}

      {bookings && bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
          <p className="font-semibold">No bookings yet.</p>
          <p className="mt-1 text-sm text-moss">Pick an event and book your first seat.</p>
          <Link to="/events" className="mt-4 inline-block font-semibold text-pine hover:underline">
            Browse events
          </Link>
        </div>
      )}

      {bookings && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={cancel} />
          ))}
        </div>
      )}
    </>
  );
}

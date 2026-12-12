import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { BookDialog } from '../features/events/BookDialog';
import { EventCard } from '../features/events/EventCard';
import { emptyFilters, hasFilters, SearchBar, toQueryString, type SearchFilters } from '../features/events/SearchBar';
import { api } from '../lib/api';
import type { Booking, Event } from '../lib/types';

const DEBOUNCE_MS = 300;

export function EventsPage() {
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters);
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<Event | null>(null);
  const [notice, setNotice] = useState<Booking | null>(null);

  const load = useCallback(async () => {
    try {
      const path = hasFilters(filters) ? `/events/search?${toQueryString(filters)}` : '/events';
      setEvents(await api.get<Event[]>(path));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events.');
    }
  }, [filters]);

  // Typing in the filters refetches after a short pause rather than on every keystroke.
  useEffect(() => {
    const timer = setTimeout(load, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [load]);

  function onBooked(result: Booking) {
    setBooking(null);
    setNotice(result);
    void load();
  }

  return (
    <>
      <PageHeader title="Upcoming events" subtitle="Find an event and book your seats." />

      <SearchBar value={filters} onChange={setFilters} />

      {notice && (
        <div role="status" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-mint bg-mint px-4 py-3 text-sm text-forest">
          <span>
            Booked {notice.tickets} {notice.tickets === 1 ? 'seat' : 'seats'} for <strong>{notice.event.name}</strong>.{' '}
            <Link to="/bookings" className="font-semibold underline">
              See my bookings
            </Link>
          </span>
          <Button variant="ghost" onClick={() => setNotice(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-ember/20 bg-ember-soft px-4 py-3 text-sm text-ember">
          {error}
        </p>
      )}

      {events && events.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-line bg-white p-10 text-center">
          <p className="font-semibold">{hasFilters(filters) ? 'No events match these filters.' : 'No upcoming events yet.'}</p>
          {hasFilters(filters) && (
            <Button variant="ghost" className="mt-3" onClick={() => setFilters(emptyFilters)}>
              Clear filters
            </Button>
          )}
        </div>
      )}

      {events && events.length > 0 && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={setBooking} />
          ))}
        </div>
      )}

      {booking && <BookDialog event={booking} onClose={() => setBooking(null)} onBooked={onBooked} />}
    </>
  );
}

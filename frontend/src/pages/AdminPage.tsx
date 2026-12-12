import { useCallback, useEffect, useState } from 'react';
import { Button } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { AddSeatsDialog } from '../features/admin/AddSeatsDialog';
import { summarise } from '../features/admin/adminStats';
import { EventForm, type EventFormValues } from '../features/admin/EventForm';
import { EventsTable } from '../features/admin/EventsTable';
import { api } from '../lib/api';
import type { Event } from '../lib/types';

type Panel = { kind: 'create' } | { kind: 'edit'; event: Event } | { kind: 'seats'; event: Event } | null;

export function AdminPage() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setEvents(await api.get<Event[]>('/events'));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function done(message: string) {
    setPanel(null);
    setNotice(message);
    await load();
  }

  async function submitForm(values: EventFormValues) {
    if (panel?.kind === 'edit') {
      const saved = await api.put<Event>(`/events/${panel.event.id}`, values);
      await done(`Saved changes to ${saved.name}.`);
    } else {
      const created = await api.post<Event>('/events', values);
      await done(`Created ${created.name}.`);
    }
  }

  async function remove(event: Event) {
    if (!window.confirm(`Delete ${event.name}? Existing bookings for it will be removed too.`)) return;
    try {
      await api.del(`/events/${event.id}`);
      await done(`Deleted ${event.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete. Try again.');
    }
  }

  const stats = summarise(events ?? []);

  return (
    <>
      <PageHeader
        title="Admin"
        subtitle="Manage upcoming events and their seats."
        action={<Button onClick={() => setPanel({ kind: 'create' })}>New event</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming events" value={stats.upcoming} />
        <StatCard label="Seats available" value={stats.seats} hint="Across all upcoming events" />
        <StatCard label="Sold out" value={stats.soldOut} hint={stats.soldOut === 1 ? 'event with no seats left' : 'events with no seats left'} />
      </div>

      {notice && (
        <div role="status" className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-mint bg-mint px-4 py-3 text-sm text-forest">
          <span>{notice}</span>
          <Button variant="ghost" onClick={() => setNotice(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 rounded-xl border border-ember/20 bg-ember-soft px-4 py-3 text-sm text-ember">
          {error}
        </p>
      )}

      <div className="mt-6">
        {events && events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
            <p className="font-semibold">No upcoming events.</p>
            <p className="mt-1 text-sm text-moss">Create the first one to open bookings.</p>
          </div>
        ) : (
          events && (
            <EventsTable
              events={events}
              onEdit={(event) => setPanel({ kind: 'edit', event })}
              onAddSeats={(event) => setPanel({ kind: 'seats', event })}
              onDelete={remove}
            />
          )
        )}
      </div>

      {panel?.kind === 'create' && <EventForm onSubmit={submitForm} onClose={() => setPanel(null)} />}
      {panel?.kind === 'edit' && <EventForm initial={panel.event} onSubmit={submitForm} onClose={() => setPanel(null)} />}
      {panel?.kind === 'seats' && (
        <AddSeatsDialog
          event={panel.event}
          onClose={() => setPanel(null)}
          onAdded={(event, added) => void done(`Added ${added} seats to ${event.name}.`)}
        />
      )}
    </>
  );
}

import { Button } from '../../components/Button';
import { Pill } from '../../components/Pill';
import { formatDateTime, formatPrice } from '../../lib/format';
import type { Event } from '../../lib/types';

const th = 'px-3 py-3 text-left text-xs font-semibold text-moss';
const td = 'px-3 py-3 align-middle text-sm';

export function EventsTable({
  events,
  onEdit,
  onAddSeats,
  onDelete,
}: {
  events: Event[];
  onEdit: (event: Event) => void;
  onAddSeats: (event: Event) => void;
  onDelete: (event: Event) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[760px] border-collapse">
        <thead className="border-b border-line">
          <tr>
            <th className={th}>Event</th>
            <th className={th}>When</th>
            <th className={`${th} text-right`}>Price</th>
            <th className={`${th} text-right`}>Seats</th>
            <th className={th}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id} className="border-b border-line last:border-b-0">
              <td className={`${td} min-w-[240px]`}>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{event.name}</p>
                  <Pill tone="info">{event.category}</Pill>
                </div>
                <p className="max-w-[300px] truncate text-xs text-moss" title={event.venue}>
                  {event.code} — {event.venue}
                </p>
              </td>
              <td className={`${td} whitespace-nowrap`}>{formatDateTime(event.startsAt)}</td>
              <td className={`${td} whitespace-nowrap text-right font-semibold`}>{formatPrice(event.price)}</td>
              <td className={`${td} text-right`}>
                {event.seatsAvailable === 0 ? <Pill tone="warn">Sold out</Pill> : <span className="font-semibold">{event.seatsAvailable}</span>}
              </td>
              <td className={`${td} whitespace-nowrap text-right`}>
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(event)}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onAddSeats(event)}>
                    Add seats
                  </Button>
                  <Button variant="ghost" size="sm" className="text-ember hover:bg-ember-soft" onClick={() => onDelete(event)}>
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

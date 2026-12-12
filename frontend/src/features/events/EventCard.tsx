import { Button } from '../../components/Button';
import { Pill } from '../../components/Pill';
import { hasStarted, isSoldOut } from '../../lib/eventStatus';
import { formatDateTime, formatPrice } from '../../lib/format';
import type { Event } from '../../lib/types';

const LOW_STOCK = 10;

/**
 * An event drawn as a ticket stub: details on top, a perforated tear line,
 * then the price and the Book button. The button itself says why it is
 * disabled ("Sold out" / "Started") so the state never relies on colour.
 */
export function EventCard({ event, onBook }: { event: Event; onBook: (event: Event) => void }) {
  const soldOut = isSoldOut(event);
  const started = hasStarted(event);
  const label = started ? 'Started' : soldOut ? 'Sold out' : 'Book';
  const lowStock = !soldOut && event.seatsAvailable <= LOW_STOCK;

  return (
    <article className="flex overflow-hidden rounded-2xl border border-line bg-white">
      <div className="w-1.5 shrink-0 bg-forest" aria-hidden="true" />
      <div className="flex flex-1 flex-col">
        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <Pill tone="info">{event.category}</Pill>
            {started ? <Pill>Started</Pill> : soldOut ? <Pill tone="warn">Sold out</Pill> : null}
          </div>
          <h3 className="mt-3 text-lg font-extrabold leading-tight tracking-tight">{event.name}</h3>
          <p className="mt-1 text-sm text-moss">{event.venue}</p>
          <p className="mt-3 text-sm font-semibold">{formatDateTime(event.startsAt)}</p>
          <p className={`mt-1 text-sm ${lowStock ? 'font-semibold text-ember' : 'text-moss'}`}>
            {soldOut ? 'No seats left' : lowStock ? `Only ${event.seatsAvailable} seats left` : `${event.seatsAvailable} seats left`}
          </p>
        </div>

        <div className="tear-line mx-4" aria-hidden="true" />

        <div className="flex items-center justify-between gap-3 p-5 pt-4">
          <span className="text-lg font-extrabold">{formatPrice(event.price)}</span>
          <Button disabled={soldOut || started} onClick={() => onBook(event)}>
            {label}
          </Button>
        </div>
      </div>
    </article>
  );
}

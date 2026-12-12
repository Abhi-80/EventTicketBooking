import { Button } from '../../components/Button';
import { Pill } from '../../components/Pill';
import { hasStarted } from '../../lib/eventStatus';
import { formatDateTime, formatPrice } from '../../lib/format';
import type { Booking } from '../../lib/types';

/**
 * One booking: the event, how many seats, what was paid, and its status.
 * Cancel is offered only while the API would accept it (confirmed, not started).
 */
export function BookingCard({ booking, onCancel }: { booking: Booking; onCancel: (booking: Booking) => void }) {
  const cancelled = booking.status === 'CANCELLED';
  const started = hasStarted(booking.event);
  const canCancel = !cancelled && !started;

  return (
    <article className={`flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center ${cancelled ? 'opacity-70' : ''}`}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="info">{booking.event.category}</Pill>
          {cancelled ? <Pill>Cancelled</Pill> : <Pill tone="success">Confirmed</Pill>}
          {!cancelled && started && <Pill>Started</Pill>}
        </div>
        <h3 className="mt-2 text-lg font-extrabold leading-tight tracking-tight">{booking.event.name}</h3>
        <p className="text-sm text-moss">{booking.event.venue}</p>
        <p className="mt-2 text-sm font-semibold">{formatDateTime(booking.event.startsAt)}</p>
        <p className="mt-1 text-xs text-moss">
          Booked {formatDateTime(booking.bookedAt)}
          {booking.cancelledAt && ` · cancelled ${formatDateTime(booking.cancelledAt)}`}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <div className="text-right">
          <p className="text-sm text-moss">
            {booking.tickets} {booking.tickets === 1 ? 'seat' : 'seats'} × {formatPrice(booking.event.price)}
          </p>
          <p className="text-lg font-extrabold">{formatPrice(booking.totalPrice)}</p>
        </div>
        {canCancel && (
          <Button variant="danger" onClick={() => onCancel(booking)}>
            Cancel booking
          </Button>
        )}
      </div>
    </article>
  );
}

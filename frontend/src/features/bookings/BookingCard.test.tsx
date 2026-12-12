import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Booking } from '../../lib/types';
import { BookingCard } from './BookingCard';

const DAY_MS = 24 * 60 * 60 * 1000;

const confirmed: Booking = {
  id: 'b1',
  userId: 'u1',
  eventId: 'e1',
  tickets: 2,
  totalPrice: 1000,
  status: 'CONFIRMED',
  bookedAt: '2026-12-10T10:00:00.000Z',
  cancelledAt: null,
  event: {
    id: 'e1',
    code: 'THTR-001',
    name: 'The Glass Lantern',
    venue: 'Prithvi Theatre, Mumbai',
    category: 'theatre',
    startsAt: new Date(Date.now() + 3 * DAY_MS).toISOString(),
    price: 500,
    seatsAvailable: 40,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
};

describe('BookingCard', () => {
  it('shows a Cancel button for a confirmed booking on an upcoming event', () => {
    render(<BookingCard booking={confirmed} onCancel={() => {}} />);

    expect(screen.getByRole('button', { name: 'Cancel booking' })).toBeEnabled();
  });

  it('hides Cancel when the booking is cancelled', () => {
    render(<BookingCard booking={{ ...confirmed, status: 'CANCELLED', cancelledAt: '2026-12-11T00:00:00.000Z' }} onCancel={() => {}} />);

    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });

  it('hides Cancel when the event has started', () => {
    const started = { ...confirmed, event: { ...confirmed.event, startsAt: new Date(Date.now() - DAY_MS).toISOString() } };
    render(<BookingCard booking={started} onCancel={() => {}} />);

    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
  });

  it('shows the total paid formatted in rupees', () => {
    render(<BookingCard booking={confirmed} onCancel={() => {}} />);

    expect(screen.getByText('₹1,000.00')).toBeInTheDocument();
  });

  it('calls onCancel with the booking when Cancel is clicked', async () => {
    const onCancel = vi.fn();
    render(<BookingCard booking={confirmed} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));

    expect(onCancel).toHaveBeenCalledWith(confirmed);
  });
});

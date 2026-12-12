import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Event } from '../../lib/types';
import { EventCard } from './EventCard';

const DAY_MS = 24 * 60 * 60 * 1000;

const upcoming: Event = {
  id: 'e1',
  code: 'CONC-001',
  name: 'Midnight Strings Live',
  venue: 'Nehru Stadium, Delhi',
  category: 'concert',
  startsAt: new Date(Date.now() + 5 * DAY_MS).toISOString(),
  price: 1499,
  seatsAvailable: 120,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('EventCard', () => {
  it('renders an enabled Book button for an upcoming event with seats', () => {
    render(<EventCard event={upcoming} onBook={() => {}} />);

    expect(screen.getByRole('button', { name: 'Book' })).toBeEnabled();
  });

  it('disables the button and says "Sold out" when no seats remain', () => {
    render(<EventCard event={{ ...upcoming, seatsAvailable: 0 }} onBook={() => {}} />);

    const button = screen.getByRole('button', { name: 'Sold out' });
    expect(button).toBeDisabled();
  });

  it('disables the button and says "Started" once the event has begun', () => {
    const started = { ...upcoming, startsAt: new Date(Date.now() - DAY_MS).toISOString() };
    render(<EventCard event={started} onBook={() => {}} />);

    expect(screen.getByRole('button', { name: 'Started' })).toBeDisabled();
  });

  it('calls onBook with the event when Book is clicked', async () => {
    const onBook = vi.fn();
    render(<EventCard event={upcoming} onBook={onBook} />);

    await userEvent.click(screen.getByRole('button', { name: 'Book' }));

    expect(onBook).toHaveBeenCalledWith(upcoming);
  });

  it('shows the price in rupees and the seats left', () => {
    render(<EventCard event={upcoming} onBook={() => {}} />);

    expect(screen.getByText('₹1,499.00')).toBeInTheDocument();
    expect(screen.getByText(/120 seats left/)).toBeInTheDocument();
  });
});

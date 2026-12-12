import { render, screen } from '@testing-library/react';
import type { Event } from '../../lib/types';
import { EventForm } from './EventForm';

const existing: Event = {
  id: 'e1',
  code: 'CONF-001',
  name: 'DevSummit India 2026',
  venue: 'HICC, Hyderabad',
  category: 'conference',
  startsAt: '2026-12-23T09:00:00.000Z',
  price: 2999,
  seatsAvailable: 300,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('EventForm', () => {
  it('asks for seats when creating a new event', () => {
    render(<EventForm onSubmit={async () => {}} onClose={() => {}} />);

    expect(screen.getByLabelText('Seats available')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create event' })).toBeInTheDocument();
  });

  it('does not offer a seats field when editing (seats change only via Add seats)', () => {
    render(<EventForm initial={existing} onSubmit={async () => {}} onClose={() => {}} />);

    expect(screen.queryByLabelText('Seats available')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
  });

  it('pre-fills the fields when editing', () => {
    render(<EventForm initial={existing} onSubmit={async () => {}} onClose={() => {}} />);

    expect(screen.getByLabelText('Name')).toHaveValue('DevSummit India 2026');
    expect(screen.getByLabelText('Event code')).toHaveValue('CONF-001');
    expect(screen.getByLabelText('Category')).toHaveValue('conference');
  });

  it('moves keyboard focus into the form when it opens', () => {
    render(<EventForm onSubmit={async () => {}} onClose={() => {}} />);

    expect(screen.getByLabelText('Event code')).toHaveFocus();
  });
});

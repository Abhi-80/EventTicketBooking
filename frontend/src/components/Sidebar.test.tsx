import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { User } from '../lib/types';
import { Sidebar } from './Sidebar';

const user: User = { id: 'u1', name: 'Ann', email: 'ann@example.com', role: 'USER' };

function renderSidebar(role: User['role']) {
  return render(
    <MemoryRouter>
      <Sidebar user={{ ...user, role }} onLogout={() => {}} />
    </MemoryRouter>,
  );
}

describe('Sidebar', () => {
  it('shows Events and My bookings for every user', () => {
    renderSidebar('USER');
    expect(screen.getByRole('link', { name: 'Events' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My bookings' })).toBeInTheDocument();
  });

  it('hides the Admin link for regular users', () => {
    renderSidebar('USER');
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
  });

  it('shows the Admin link for admins', () => {
    renderSidebar('ADMIN');
    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument();
  });
});

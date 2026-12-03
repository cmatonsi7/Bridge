import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppNotFoundPage from '../pages/app/AppNotFoundPage';

vi.mock('../features/auth/AuthProvider', () => ({ useAuth: () => ({ state: { status: 'signedOut' } }) }));

describe('an address under /app that matches no section', () => {
  it('says so and offers the way back, rather than leaving a blank page', () => {
    render(
      <MemoryRouter>
        <AppNotFoundPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('couldn’t find that page');
    expect(screen.getByText(/Check the address/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Go to your dashboard' })).toBeTruthy();
  });
});

import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import type { EventWithId } from '@sportbridge/shared';

const state = {
  pending: { status: 'ready', data: [] as EventWithId[] } as {
    status: string;
    data?: EventWithId[];
    message?: string;
  },
  reviews: [] as { id: string; decision: string; reason?: string }[],
  reject: null as Error | null,
};

vi.mock('../features/events/eventsService', () => ({
  useApprovedEvents: () => state.pending,
  usePendingEvents: () => state.pending,
  submitEvent: async () => ({ id: 'e1', status: 'pending' as const }),
  reviewEvent: async (id: string, decision: 'approved' | 'declined', reason?: string) => {
    if (state.reject) throw state.reject;
    state.reviews.push({ id, decision, reason });
    return { ok: true as const };
  },
}));

const { default: AdminEvents } = await import('../pages/app/admin/AdminEvents');

const event = (over: Partial<EventWithId> = {}): EventWithId => ({
  id: 'e1',
  title: 'Milnerton Charity Golf Day',
  category: 'Golf day',
  sports: ['Golf'],
  description: 'An eighteen-hole fourball alliance in aid of the junior development fund.',
  startDate: '2099-03-14',
  endDate: null,
  startTime: '07:30',
  venue: 'Milnerton Golf Club',
  city: 'Cape Town',
  province: 'Western Cape',
  isFree: false,
  priceZar: 650,
  link: 'https://example.org/entries',
  organiserName: 'Milnerton Golf Club',
  status: 'pending',
  declineReason: null,
  reviewedByUid: null,
  reviewedAt: null,
  createdAt: '2026-11-19T00:00:00.000Z',
  updatedAt: '2026-11-19T00:00:00.000Z',
  ...over,
});

beforeEach(() => {
  state.pending = { status: 'ready', data: [] };
  state.reviews = [];
  state.reject = null;
});

describe('admin events queue', () => {
  it('says the queue is empty when it is', () => {
    render(<AdminEvents />);
    expect(screen.getByText(/no events are waiting for review/i)).toBeTruthy();
  });

  it('warns staff what approving means', () => {
    render(<AdminEvents />);
    // Whoever holds this button needs to know it is a child-safety decision, not a tidiness one.
    expect(screen.getByRole('note').textContent).toMatch(/seen by children/i);
  });

  it('shows the whole submission, description and link included', () => {
    state.pending = { status: 'ready', data: [event()] };
    render(<AdminEvents />);
    expect(screen.getByRole('heading', { name: 'Milnerton Charity Golf Day' })).toBeTruthy();
    expect(screen.getByText(/eighteen-hole fourball/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'https://example.org/entries' })).toBeTruthy();
  });

  it('opens a submitted link without handing the target this page', () => {
    state.pending = { status: 'ready', data: [event()] };
    render(<AdminEvents />);
    const link = screen.getByRole('link', { name: 'https://example.org/entries' });
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('approves on one click', async () => {
    state.pending = { status: 'ready', data: [event()] };
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: /approve and publish/i }));
    await waitFor(() => expect(state.reviews).toHaveLength(1));
    expect(state.reviews[0]).toMatchObject({ id: 'e1', decision: 'approved' });
  });

  it('will not let staff decline without saying why', async () => {
    state.pending = { status: 'ready', data: [event()] };
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    const send = screen.getByRole('button', { name: /send decline/i }) as HTMLButtonElement;
    expect(send.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/why are you declining/i), {
      target: { value: 'No venue address given' },
    });
    expect(send.disabled).toBe(false);
    fireEvent.click(send);
    await waitFor(() => expect(state.reviews).toHaveLength(1));
    expect(state.reviews[0]).toMatchObject({ decision: 'declined', reason: 'No venue address given' });
  });

  it('can back out of declining', () => {
    state.pending = { status: 'ready', data: [event()] };
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('button', { name: /approve and publish/i })).toBeTruthy();
  });

  it('flags an event whose date has already passed', () => {
    state.pending = { status: 'ready', data: [event({ startDate: '2020-01-01' })] };
    render(<AdminEvents />);
    expect(screen.getByText(/already happened/i)).toBeTruthy();
  });

  it('shows oldest submissions first, so nothing sits forgotten', () => {
    state.pending = {
      status: 'ready',
      data: [
        event({ id: 'new', title: 'Newer', createdAt: '2026-11-21T00:00:00.000Z' }),
        event({ id: 'old', title: 'Older', createdAt: '2026-11-01T00:00:00.000Z' }),
      ],
    };
    render(<AdminEvents />);
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(headings.indexOf('Older')).toBeLessThan(headings.indexOf('Newer'));
  });

  it('surfaces a failure instead of pretending it worked', async () => {
    state.pending = { status: 'ready', data: [event()] };
    state.reject = new Error('Resend is down');
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: /approve and publish/i }));
    expect((await screen.findAllByRole('alert'))[0]!.textContent).toMatch(/Resend is down/);
  });

  it('shows a load error', () => {
    state.pending = { status: 'error', message: 'We couldn’t load events.' };
    render(<AdminEvents />);
    expect(screen.getByRole('alert').textContent).toMatch(/couldn’t load events/i);
  });

  it('has no axe violations', async () => {
    state.pending = { status: 'ready', data: [event()] };
    const { container } = render(<AdminEvents />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

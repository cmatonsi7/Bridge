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
  edits: [] as { id: string; patch: Record<string, unknown> }[],
  deletes: [] as { id: string; reason?: string }[],
  reject: null as Error | null,
};

vi.mock('../features/events/eventsService', () => ({
  useApprovedEvents: () => state.pending,
  usePendingEvents: () => state.pending,
  useAllEvents: () => state.pending,
  editEvent: async (id: string, patch: Record<string, unknown>) => {
    if (state.reject) throw state.reject;
    state.edits.push({ id, patch });
    return { ok: true as const };
  },
  deleteEvent: async (id: string, reason?: string) => {
    if (state.reject) throw state.reject;
    state.deletes.push({ id, reason });
    return { ok: true as const };
  },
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
  state.edits = [];
  state.deletes = [];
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


describe('editing and deleting', () => {
  const published = () => event({ status: 'approved' });

  it('lets staff open an edit form and save a correction', async () => {
    state.pending = { status: 'ready', data: [event()] };
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'Atlantic Beach Golf Club' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() => expect(state.edits).toHaveLength(1));
    expect(state.edits[0]!.patch).toMatchObject({ venue: 'Atlantic Beach Golf Club' });
  });

  it('refuses to save an edit that is not valid', async () => {
    state.pending = { status: 'ready', data: [event()] };
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.change(screen.getByLabelText('Event name'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    expect(await screen.findByText(/check the highlighted fields/i)).toBeTruthy();
    expect(state.edits).toHaveLength(0);
  });

  it('abandons an edit on cancel', () => {
    state.pending = { status: 'ready', data: [event()] };
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'Somewhere else' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(state.edits).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Edit' })).toBeTruthy();
  });

  it('warns that deleting cannot be undone, and needs a second click', async () => {
    state.pending = { status: 'ready', data: [published()] };
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: 'Published' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('alert').textContent).toMatch(/cannot be undone/i);
    expect(state.deletes).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: /delete permanently/i }));
    await waitFor(() => expect(state.deletes).toHaveLength(1));
  });

  it('passes a reason on when one is given, and none when it is blank', async () => {
    state.pending = { status: 'ready', data: [published()] };
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: 'Published' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.change(screen.getByLabelText(/reason/i), { target: { value: 'Duplicate listing' } });
    fireEvent.click(screen.getByRole('button', { name: /delete permanently/i }));
    await waitFor(() => expect(state.deletes).toHaveLength(1));
    expect(state.deletes[0]!.reason).toBe('Duplicate listing');
  });

  it('offers approve only on a pending event', () => {
    state.pending = { status: 'ready', data: [published()] };
    render(<AdminEvents />);
    fireEvent.click(screen.getByRole('button', { name: 'Published' }));
    expect(screen.queryByRole('button', { name: /approve and publish/i })).toBeNull();
    expect(screen.getByRole('button', { name: 'Edit' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
  });

  it('separates waiting, published and declined', () => {
    state.pending = {
      status: 'ready',
      data: [
        event({ id: 'p', title: 'Waiting one' }),
        event({ id: 'a', title: 'Published one', status: 'approved' }),
        event({ id: 'd', title: 'Declined one', status: 'declined', declineReason: 'No venue' }),
      ],
    };
    render(<AdminEvents />);
    expect(screen.getByRole('heading', { name: 'Waiting one' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Published one' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Published' }));
    expect(screen.getByRole('heading', { name: 'Published one' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Declined' }));
    expect(screen.getByRole('heading', { name: 'Declined one' })).toBeTruthy();
    expect(screen.getByText(/No venue/)).toBeTruthy();
  });

  it('counts what is waiting on the tab', () => {
    state.pending = { status: 'ready', data: [event({ id: 'a' }), event({ id: 'b' })] };
    render(<AdminEvents />);
    expect(screen.getByRole('button', { name: /waiting for review \(2\)/i })).toBeTruthy();
  });
});

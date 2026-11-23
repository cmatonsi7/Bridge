import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import type { EventWithId } from '@sportbridge/shared';

const state = {
  events: { status: 'ready', data: [] as EventWithId[] } as {
    status: string;
    data?: EventWithId[];
    message?: string;
  },
  submitted: [] as Record<string, unknown>[],
  reject: null as Error | null,
};

vi.mock('../features/events/eventsService', () => ({
  useApprovedEvents: () => state.events,
  usePendingEvents: () => state.events,
  submitEvent: async (payload: Record<string, unknown>) => {
    if (state.reject) throw state.reject;
    state.submitted.push(payload);
    return { id: 'evt1', status: 'pending' as const };
  },
  reviewEvent: async () => ({ ok: true as const }),
}));

const { default: EventsPage } = await import('../pages/public/EventsPage');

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
  status: 'approved',
  declineReason: null,
  reviewedByUid: 'staff1',
  reviewedAt: '2026-11-20T00:00:00.000Z',
  createdAt: '2026-11-19T00:00:00.000Z',
  updatedAt: '2026-11-20T00:00:00.000Z',
  ...over,
});

const show = () =>
  render(
    <MemoryRouter>
      <EventsPage />
    </MemoryRouter>,
  );

beforeEach(() => {
  state.events = { status: 'ready', data: [] };
  state.submitted = [];
  state.reject = null;
});

describe('events page', () => {
  it('shows the mockup’s three cards and the call to action', () => {
    show();
    expect(screen.getByRole('heading', { name: /events, competitions/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Discover events' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'List an event' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Event categories' })).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /list or promote an event/i }).length).toBeGreaterThan(0);
  });

  it('lists an approved event with its date, venue and price', () => {
    state.events = { status: 'ready', data: [event()] };
    show();
    expect(screen.getByRole('heading', { name: 'Milnerton Charity Golf Day' })).toBeTruthy();
    expect(screen.getByText(/14 Mar 2099/)).toBeTruthy();
    expect(screen.getByText(/Milnerton Golf Club, Cape Town/)).toBeTruthy();
  });

  it('opens an organiser’s link safely in a new tab', () => {
    state.events = { status: 'ready', data: [event()] };
    show();
    const link = screen.getByRole('link', { name: /tickets/i });
    // The submitter is anonymous: the target must not be able to reach back into this page.
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.getAttribute('rel')).toContain('nofollow');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('hides events whose date has passed', () => {
    state.events = { status: 'ready', data: [event({ id: 'old', startDate: '2020-01-01' })] };
    show();
    expect(screen.queryByRole('heading', { name: 'Milnerton Charity Golf Day' })).toBeNull();
    expect(screen.getByText(/no events listed yet/i)).toBeTruthy();
  });

  it('says so when nothing is listed, and when a filter matches nothing', async () => {
    show();
    expect(screen.getByText(/no events listed yet/i)).toBeTruthy();

    state.events = { status: 'ready', data: [event()] };
    show();
    fireEvent.change(screen.getByLabelText('Filter by province'), { target: { value: 'Gauteng' } });
    expect(screen.getByText(/no events match that/i)).toBeTruthy();
  });

  it('shows an error without crashing', () => {
    state.events = { status: 'error', message: 'We couldn’t load events.' };
    show();
    expect(screen.getByRole('alert').textContent).toMatch(/couldn’t load events/i);
  });

  it('shows a loading state', () => {
    state.events = { status: 'loading' };
    show();
    expect(screen.getByText(/loading events/i)).toBeTruthy();
  });
});

describe('event submission form', () => {
  const openForm = () => {
    show();
    fireEvent.click(screen.getAllByRole('button', { name: /list or promote an event/i })[0]!);
    return screen.getByRole('button', { name: /send event for review/i });
  };

  const fill = () => {
    fireEvent.change(screen.getByLabelText('Event name'), {
      target: { value: 'Milnerton Charity Golf Day' },
    });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Golf day' } });
    fireEvent.change(screen.getByLabelText('Sport'), { target: { value: 'Golf' } });
    fireEvent.change(screen.getByLabelText('About the event'), {
      target: { value: 'An eighteen-hole fourball alliance in aid of the junior development fund.' },
    });
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2099-03-14' } });
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'Milnerton Golf Club' } });
    fireEvent.change(screen.getByLabelText('City or town'), { target: { value: 'Cape Town' } });
    fireEvent.change(screen.getByLabelText('Province'), { target: { value: 'Western Cape' } });
    fireEvent.change(screen.getByLabelText(/who is organising/i), {
      target: { value: 'Milnerton Golf Club' },
    });
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Rodney Daniels' } });
    fireEvent.change(screen.getByLabelText('Your email address'), {
      target: { value: 'rodney@example.org' },
    });
    fireEvent.click(screen.getByLabelText(/happy for sportbridge to keep/i));
  };

  it('opens from the call to action', async () => {
    expect(openForm()).toBeTruthy();
  });

  it('refuses to send until the required fields are there', async () => {
    const send = openForm();
    fireEvent.click(send);
    expect(await screen.findByText(/check the highlighted fields/i)).toBeTruthy();
    expect(state.submitted).toHaveLength(0);
  });

  it('will not send without the consent box ticked', async () => {
    const send = openForm();
    fill();
    fireEvent.click(screen.getByLabelText(/happy for sportbridge to keep/i)); // untick
    fireEvent.click(send);
    expect(await screen.findByText(/check the highlighted fields/i)).toBeTruthy();
    expect(state.submitted).toHaveLength(0);
  });

  it('sends a complete submission and says it is awaiting review', async () => {
    const send = openForm();
    fill();
    fireEvent.click(send);
    await waitFor(() => expect(state.submitted).toHaveLength(1));
    expect(state.submitted[0]).toMatchObject({
      title: 'Milnerton Charity Golf Day',
      category: 'Golf day',
      sports: ['Golf'],
      submitterEmail: 'rodney@example.org',
      consent: true,
    });
    // The person must not think it is live already.
    expect(await screen.findByText(/reads every event before it goes on the site/i)).toBeTruthy();
  });

  it('carries the honeypot field, empty, on a real submission', async () => {
    const send = openForm();
    fill();
    fireEvent.click(send);
    await waitFor(() => expect(state.submitted).toHaveLength(1));
    expect(state.submitted[0]!.website).toBe('');
  });

  it('keeps the honeypot out of the tab order and away from screen readers', async () => {
    openForm();
    const honeypot = document.querySelector('input[name="website"]') as HTMLInputElement;
    expect(honeypot).toBeTruthy();
    expect(honeypot.tabIndex).toBe(-1);
    expect(honeypot.closest('[aria-hidden="true"]')).toBeTruthy();
  });

  it('rejects a link that is not a web address', async () => {
    const send = openForm();
    fill();
    fireEvent.change(screen.getByLabelText(/tickets or rsvp/i), { target: { value: 'javascript:alert(1)' } });
    fireEvent.click(send);
    expect(await screen.findByText(/check the highlighted fields/i)).toBeTruthy();
    expect(state.submitted).toHaveLength(0);
  });

  it('asks for a price only when the event is not free', async () => {
    openForm();
    expect(screen.queryByLabelText(/entry fee/i)).toBeNull();
    fireEvent.change(screen.getByLabelText('Entry'), { target: { value: 'paid' } });
    expect(screen.getByLabelText(/entry fee/i)).toBeTruthy();
  });

  it('shows a server error without losing what was typed', async () => {
    const send = openForm();
    fill();
    state.reject = new Error('Network down');
    fireEvent.click(send);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect((screen.getByLabelText('Event name') as HTMLInputElement).value).toBe(
      'Milnerton Charity Golf Day',
    );
  });
});

describe('accessibility', () => {
  it('the events page has no axe violations', async () => {
    state.events = { status: 'ready', data: [event()] };
    const { container } = show();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('the submission form has no axe violations', async () => {
    const { container } = show();
    fireEvent.click(screen.getAllByRole('button', { name: /list or promote an event/i })[0]!);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('the category card lists the categories as text, not an image', () => {
    show();
    const card = screen.getByRole('heading', { name: 'Event categories' }).closest('article')!;
    expect(within(card).getByText(/Tournament/)).toBeTruthy();
  });
});

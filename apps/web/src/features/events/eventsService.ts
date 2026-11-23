import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import type { EventDoc, EventWithId } from '@sportbridge/shared';
import { requireDb } from '../../lib/firebase';
import { apiFetch } from '../../lib/apiClient';
import type { Loadable } from '../athlete/athleteService';

const EVENTS = 'events';
const LOAD_ERROR = 'We couldn’t load events. Check your connection and refresh.';
/** Safety cap; filtering happens on the device, as it does for listings. */
const MAX_EVENTS = 200;

function useEventQuery(status: 'approved' | 'pending' | 'all'): Loadable<EventWithId[]> {
  const [state, setState] = useState<Loadable<EventWithId[]>>({ status: 'loading' });
  useEffect(() => {
    let q;
    try {
      const events = collection(requireDb(), EVENTS);
      // Staff read every status; everybody else is held to approved by the rules, so an unfiltered
      // query from a member would be refused rather than quietly returning less.
      q =
        status === 'all'
          ? query(events, limit(MAX_EVENTS))
          : query(events, where('status', '==', status), limit(MAX_EVENTS));
    } catch {
      setState({ status: 'error', message: LOAD_ERROR });
      return;
    }
    return onSnapshot(
      q,
      (snap) =>
        setState({
          status: 'ready',
          data: snap.docs.map((d) => ({ id: d.id, ...(d.data() as EventDoc) })),
        }),
      () => setState({ status: 'error', message: LOAD_ERROR }),
    );
  }, [status]);
  return state;
}

/**
 * Approved events. Public: this works signed out, which is the whole point of the page. The rules
 * only serve approved documents, so a pending submission cannot arrive here even by accident.
 */
export const useApprovedEvents = () => useEventQuery('approved');

/** Staff only — the rules refuse these queries for everybody else. */
export const usePendingEvents = () => useEventQuery('pending');
export const useAllEvents = () => useEventQuery('all');

/** Sends a submission from someone who may well have no account. */
export const submitEvent = (payload: Record<string, unknown>) =>
  apiFetch<{ id: string | null; status: 'pending' }>('/events', { method: 'POST', json: payload });

export const reviewEvent = (id: string, decision: 'approved' | 'declined', reason?: string) =>
  apiFetch<{ ok: true }>(`/events/${id}/review`, { method: 'POST', json: { decision, reason } });

export const editEvent = (id: string, patch: Record<string, unknown>) =>
  apiFetch<{ ok: true }>(`/events/${id}`, { method: 'PATCH', json: patch });

/** Permanent. A reason, when given, is emailed to the organiser. */
export const deleteEvent = (id: string, reason?: string) =>
  apiFetch<{ ok: true }>(`/events/${id}`, { method: 'DELETE', json: { reason } });

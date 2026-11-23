import { useState } from 'react';
import { formatEventDates, formatEventPrice, isUpcomingEvent, type EventWithId } from '@sportbridge/shared';
import { reviewEvent, usePendingEvents } from '../../../features/events/eventsService';

const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.');

/**
 * Staff: read every submitted event before anybody else can.
 *
 * This queue is the only thing between an anonymous submission and a page that children read, so the
 * card below shows the whole event rather than a summary — the description and the link included,
 * because those are where anything unsuitable would actually be.
 */
export default function AdminEvents() {
  const pending = usePendingEvents();
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="sb-member-notice" role="note">
        Anyone can submit an event from the public events page, with no account. Nothing they send is visible
        to anybody until it is approved here. Read the description and open the link before approving: this
        page is seen by children. The organiser is emailed either way.
      </div>
      <div className="sb-section-title">
        <h2>Waiting for review</h2>
      </div>
      {pending.status === 'error' ? (
        <div className="sb-card sb-empty" role="alert">
          {pending.message}
        </div>
      ) : pending.status === 'loading' ? (
        <div className="sb-card sb-empty">Loading…</div>
      ) : pending.data.length === 0 ? (
        <div className="sb-card sb-empty">No events are waiting for review.</div>
      ) : (
        [...pending.data]
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
          .map((e) => <Row key={e.id} event={e} />)
      )}
    </div>
  );
}

function Row({ event: e }: { event: EventWithId }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [declining, setDeclining] = useState(false);
  const past = !isUpcomingEvent(e);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <article className="sb-card" style={{ padding: 18 }}>
      <span className="sb-tag">{e.category}</span>
      <h3 style={{ margin: '10px 0 4px' }}>{e.title}</h3>
      <p className="sb-meta" style={{ margin: 0 }}>
        {e.organiserName} · {e.sports.join(', ')}
        <br />
        {e.venue}, {e.city}, {e.province}
        <br />
        {formatEventDates(e)}
        {e.startTime ? ` · ${e.startTime}` : ''} · {formatEventPrice(e)}
      </p>
      {past && (
        <p className="sb-form-status err" style={{ marginTop: 10 }} role="note">
          This event has already happened. Approving it will not show it on the site.
        </p>
      )}
      <p style={{ whiteSpace: 'pre-line', marginTop: 12 }}>{e.description}</p>
      {e.link && (
        <p className="sb-meta">
          Link: {/* Opened by staff on purpose, but still sandboxed from this page. */}
          <a href={e.link} target="_blank" rel="noopener noreferrer nofollow ugc">
            {e.link}
          </a>
        </p>
      )}

      {declining && (
        <div className="sb-field full" style={{ marginTop: 10 }}>
          <label htmlFor={`decline-${e.id}`}>Why are you declining it?</label>
          <textarea
            id={`decline-${e.id}`}
            rows={2}
            maxLength={500}
            value={reason}
            onChange={(ev) => setReason(ev.target.value)}
            placeholder="This is emailed to the organiser, so say what would need to change."
          />
        </div>
      )}

      <div className="sb-form-actions" style={{ justifyContent: 'flex-start', marginTop: 12 }}>
        {error && (
          <span className="sb-form-status err" role="alert">
            {error}
          </span>
        )}
        {declining ? (
          <>
            <button
              type="button"
              className="sb-btn primary"
              disabled={busy || !reason.trim()}
              onClick={() => void run(() => reviewEvent(e.id, 'declined', reason.trim()))}
            >
              {busy ? 'Sending…' : 'Send decline'}
            </button>
            <button type="button" className="sb-btn" disabled={busy} onClick={() => setDeclining(false)}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="sb-btn primary"
              disabled={busy}
              onClick={() => void run(() => reviewEvent(e.id, 'approved'))}
            >
              {busy ? 'Working…' : 'Approve and publish'}
            </button>
            <button type="button" className="sb-btn" disabled={busy} onClick={() => setDeclining(true)}>
              Decline
            </button>
          </>
        )}
      </div>
    </article>
  );
}

import { useState } from 'react';
import {
  EVENT_CATEGORIES,
  PROVINCES,
  SPORTS,
  eventEditSchema,
  formatEventDates,
  formatEventPrice,
  isUpcomingEvent,
  type EventCategory,
  type EventStatus,
  type EventWithId,
  type Province,
  type Sport,
} from '@sportbridge/shared';
import { ApiError } from '../../../lib/apiClient';
import { deleteEvent, editEvent, reviewEvent, useAllEvents } from '../../../features/events/eventsService';

const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.');

const TABS: { key: EventStatus; label: string; empty: string }[] = [
  { key: 'pending', label: 'Waiting for review', empty: 'No events are waiting for review.' },
  { key: 'approved', label: 'Published', empty: 'Nothing is published yet.' },
  { key: 'declined', label: 'Declined', empty: 'Nothing has been declined.' },
];

/**
 * Staff: read every submitted event before anybody else can, and manage the ones already published.
 *
 * The pending queue is the only thing between an anonymous submission and a page that children read,
 * so each card shows the whole event — description and link included, because that is where anything
 * unsuitable would actually be. Published events stay reachable here because the database should not
 * be the only way to take one down.
 */
export default function AdminEvents() {
  const all = useAllEvents();
  const [tab, setTab] = useState<EventStatus>('pending');

  const current = TABS.find((t) => t.key === tab)!;
  const items =
    all.status === 'ready'
      ? all.data
          .filter((e) => e.status === tab)
          .sort((a, b) =>
            tab === 'pending'
              ? a.createdAt.localeCompare(b.createdAt)
              : a.startDate.localeCompare(b.startDate),
          )
      : [];
  const waiting = all.status === 'ready' ? all.data.filter((e) => e.status === 'pending').length : 0;

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="sb-member-notice" role="note">
        Anyone can submit an event from the public events page, with no account. Nothing they send is visible
        to anybody until it is approved here. Read the description and open the link before approving: this
        page is seen by children. The organiser is emailed either way.
      </div>

      <nav className="sb-tabs" aria-label="Event statuses">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={t.key === tab ? 'active' : undefined}
            aria-current={t.key === tab ? 'true' : undefined}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            {t.key === 'pending' && waiting > 0 ? ` (${waiting})` : ''}
          </button>
        ))}
      </nav>

      {all.status === 'error' ? (
        <div className="sb-card sb-empty" role="alert">
          {all.message}
        </div>
      ) : all.status === 'loading' ? (
        <div className="sb-card sb-empty">Loading…</div>
      ) : items.length === 0 ? (
        <div className="sb-card sb-empty">{current.empty}</div>
      ) : (
        items.map((e) => <Row key={e.id} event={e} />)
      )}
    </div>
  );
}

type Draft = {
  title: string;
  category: EventCategory | '';
  sport: Sport | '';
  description: string;
  startDate: string;
  endDate: string;
  startTime: string;
  venue: string;
  city: string;
  province: Province | '';
  isFree: boolean;
  priceZar: string;
  link: string;
  organiserName: string;
};

const draftFrom = (e: EventWithId): Draft => ({
  title: e.title,
  category: e.category,
  sport: e.sports[0] ?? '',
  description: e.description,
  startDate: e.startDate,
  endDate: e.endDate ?? '',
  startTime: e.startTime ?? '',
  venue: e.venue,
  city: e.city,
  province: e.province,
  isFree: e.isFree,
  priceZar: e.priceZar == null ? '' : String(e.priceZar),
  link: e.link ?? '',
  organiserName: e.organiserName,
});

const payloadFrom = (d: Draft) => ({
  title: d.title,
  category: d.category,
  sports: d.sport ? [d.sport] : [],
  description: d.description,
  startDate: d.startDate,
  endDate: d.endDate,
  startTime: d.startTime,
  venue: d.venue,
  city: d.city,
  province: d.province,
  isFree: d.isFree,
  priceZar: d.isFree ? null : d.priceZar === '' ? null : Number(d.priceZar),
  link: d.link,
  organiserName: d.organiserName,
});

type Mode = 'view' | 'edit' | 'decline' | 'delete';

function Row({ event: e }: { event: EventWithId }) {
  const [mode, setMode] = useState<Mode>('view');
  const [reason, setReason] = useState('');
  const [draft, setDraft] = useState<Draft>(() => draftFrom(e));
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const past = !isUpcomingEvent(e);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      setMode('view');
      setReason('');
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        const next: Record<string, string | undefined> = {};
        for (const [k, v] of Object.entries(err.fields)) next[k === 'sports' ? 'sport' : k] = v?.[0];
        setErrors(next);
      }
      setError(errorText(err));
    }
    setBusy(false);
  };

  const save = () => {
    const payload = payloadFrom(draft);
    const parsed = eventEditSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Record<string, string | undefined> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.') || 'form';
        next[key === 'sports' ? 'sport' : key] ??= issue.message;
      }
      setErrors(next);
      setError('Please check the highlighted fields.');
      return;
    }
    setErrors({});
    void run(() => editEvent(e.id, payload));
  };

  const set =
    <K extends keyof Draft>(k: K) =>
    (v: Draft[K]) => {
      setDraft((prev) => ({ ...prev, [k]: v }));
      setErrors((prev) => ({ ...prev, [k]: undefined }));
    };

  const field = (key: keyof Draft, label: string, node: React.ReactNode, full = false) => (
    <div className={full ? 'sb-field full' : 'sb-field'}>
      <label htmlFor={`edit-${e.id}-${key}`}>{label}</label>
      {node}
      {errors[key] && (
        <span className="field-error" role="alert">
          {errors[key]}
        </span>
      )}
    </div>
  );

  return (
    <article className="sb-card" style={{ padding: 18 }}>
      <span className="sb-tag">{e.category}</span>
      {e.status === 'declined' && (
        <span className="sb-tag" style={{ marginLeft: 8 }}>
          Declined
        </span>
      )}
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
          {e.status === 'approved'
            ? 'This event has passed, so it no longer shows on the site.'
            : 'This event has already happened. Approving it will not show it on the site.'}
        </p>
      )}
      {e.declineReason && (
        <p className="sb-meta" style={{ marginTop: 10 }}>
          Declined because: {e.declineReason}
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

      {mode === 'edit' && (
        <div className="sb-form-grid" style={{ marginTop: 14 }}>
          {field(
            'title',
            'Event name',
            <input
              id={`edit-${e.id}-title`}
              value={draft.title}
              maxLength={120}
              onChange={(ev) => set('title')(ev.target.value)}
            />,
            true,
          )}
          {field(
            'category',
            'Category',
            <select
              id={`edit-${e.id}-category`}
              value={draft.category}
              onChange={(ev) => set('category')(ev.target.value as EventCategory)}
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>,
          )}
          {field(
            'sport',
            'Sport',
            <select
              id={`edit-${e.id}-sport`}
              value={draft.sport}
              onChange={(ev) => set('sport')(ev.target.value as Sport)}
            >
              {SPORTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>,
          )}
          {field(
            'startDate',
            'Date',
            <input
              id={`edit-${e.id}-startDate`}
              type="date"
              value={draft.startDate}
              onChange={(ev) => set('startDate')(ev.target.value)}
            />,
          )}
          {field(
            'endDate',
            'End date',
            <input
              id={`edit-${e.id}-endDate`}
              type="date"
              value={draft.endDate}
              onChange={(ev) => set('endDate')(ev.target.value)}
            />,
          )}
          {field(
            'startTime',
            'Start time',
            <input
              id={`edit-${e.id}-startTime`}
              type="time"
              value={draft.startTime}
              onChange={(ev) => set('startTime')(ev.target.value)}
            />,
          )}
          {field(
            'venue',
            'Venue',
            <input
              id={`edit-${e.id}-venue`}
              value={draft.venue}
              maxLength={120}
              onChange={(ev) => set('venue')(ev.target.value)}
            />,
          )}
          {field(
            'city',
            'City or town',
            <input
              id={`edit-${e.id}-city`}
              value={draft.city}
              maxLength={60}
              onChange={(ev) => set('city')(ev.target.value)}
            />,
          )}
          {field(
            'province',
            'Province',
            <select
              id={`edit-${e.id}-province`}
              value={draft.province}
              onChange={(ev) => set('province')(ev.target.value as Province)}
            >
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>,
          )}
          {field(
            'organiserName',
            'Organiser',
            <input
              id={`edit-${e.id}-organiserName`}
              value={draft.organiserName}
              maxLength={120}
              onChange={(ev) => set('organiserName')(ev.target.value)}
            />,
          )}
          <div className="sb-field">
            <label htmlFor={`edit-${e.id}-isFree`}>Entry</label>
            <select
              id={`edit-${e.id}-isFree`}
              value={draft.isFree ? 'free' : 'paid'}
              onChange={(ev) => set('isFree')(ev.target.value === 'free')}
            >
              <option value="free">Free to enter</option>
              <option value="paid">There is a fee</option>
            </select>
          </div>
          {!draft.isFree &&
            field(
              'priceZar',
              'Entry fee (R)',
              <input
                id={`edit-${e.id}-priceZar`}
                type="number"
                min={1}
                value={draft.priceZar}
                onChange={(ev) => set('priceZar')(ev.target.value)}
              />,
            )}
          {field(
            'link',
            'Tickets or RSVP link',
            <input
              id={`edit-${e.id}-link`}
              type="url"
              value={draft.link}
              onChange={(ev) => set('link')(ev.target.value)}
            />,
            true,
          )}
          {field(
            'description',
            'About the event',
            <textarea
              id={`edit-${e.id}-description`}
              rows={5}
              maxLength={2000}
              value={draft.description}
              onChange={(ev) => set('description')(ev.target.value)}
            />,
            true,
          )}
        </div>
      )}

      {mode === 'decline' && (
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

      {mode === 'delete' && (
        <div className="sb-field full" style={{ marginTop: 10 }}>
          <p className="sb-form-status err" role="alert" style={{ marginBottom: 8 }}>
            Deleting removes this event and the organiser&apos;s contact details for good. It cannot be
            undone.
          </p>
          <label htmlFor={`delete-${e.id}`}>Reason (optional)</label>
          <textarea
            id={`delete-${e.id}`}
            rows={2}
            maxLength={500}
            value={reason}
            onChange={(ev) => setReason(ev.target.value)}
            placeholder="If you give a reason, the organiser is emailed. Leave it blank for spam."
          />
        </div>
      )}

      <div className="sb-form-actions" style={{ justifyContent: 'flex-start', marginTop: 12 }}>
        {error && (
          <span className="sb-form-status err" role="alert">
            {error}
          </span>
        )}

        {mode === 'view' && (
          <>
            {e.status === 'pending' && (
              <>
                <button
                  type="button"
                  className="sb-btn primary"
                  disabled={busy}
                  onClick={() => void run(() => reviewEvent(e.id, 'approved'))}
                >
                  {busy ? 'Working…' : 'Approve and publish'}
                </button>
                <button type="button" className="sb-btn" disabled={busy} onClick={() => setMode('decline')}>
                  Decline
                </button>
              </>
            )}
            <button type="button" className="sb-btn" disabled={busy} onClick={() => setMode('edit')}>
              Edit
            </button>
            <button type="button" className="sb-btn" disabled={busy} onClick={() => setMode('delete')}>
              Delete
            </button>
          </>
        )}

        {mode === 'edit' && (
          <>
            <button type="button" className="sb-btn primary" disabled={busy} onClick={save}>
              {busy ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              className="sb-btn"
              disabled={busy}
              onClick={() => {
                setDraft(draftFrom(e));
                setErrors({});
                setError(null);
                setMode('view');
              }}
            >
              Cancel
            </button>
          </>
        )}

        {mode === 'decline' && (
          <>
            <button
              type="button"
              className="sb-btn primary"
              disabled={busy || !reason.trim()}
              onClick={() => void run(() => reviewEvent(e.id, 'declined', reason.trim()))}
            >
              {busy ? 'Sending…' : 'Send decline'}
            </button>
            <button type="button" className="sb-btn" disabled={busy} onClick={() => setMode('view')}>
              Cancel
            </button>
          </>
        )}

        {mode === 'delete' && (
          <>
            <button
              type="button"
              className="sb-btn primary"
              disabled={busy}
              onClick={() => void run(() => deleteEvent(e.id, reason.trim() || undefined))}
            >
              {busy ? 'Deleting…' : 'Delete permanently'}
            </button>
            <button type="button" className="sb-btn" disabled={busy} onClick={() => setMode('view')}>
              Cancel
            </button>
          </>
        )}
      </div>
    </article>
  );
}

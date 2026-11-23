import { useState, type FormEvent } from 'react';
import {
  EVENT_CATEGORIES,
  PROVINCES,
  SPORTS,
  eventSubmissionSchema,
  type EventCategory,
  type Province,
  type Sport,
} from '@sportbridge/shared';
import { ApiError } from '../../lib/apiClient';
import { submitEvent } from './eventsService';

/** The hidden field a bot fills in and a person never sees. Must match the server's HONEYPOT_FIELD. */
const HONEYPOT_FIELD = 'website';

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
  submitterName: string;
  submitterEmail: string;
  submitterPhone: string;
  consent: boolean;
};

const EMPTY: Draft = {
  title: '',
  category: '',
  sport: '',
  description: '',
  startDate: '',
  endDate: '',
  startTime: '',
  venue: '',
  city: '',
  province: '',
  isFree: true,
  priceZar: '',
  link: '',
  organiserName: '',
  submitterName: '',
  submitterEmail: '',
  submitterPhone: '',
  consent: false,
};

/** Shapes the draft the way the schema and the API expect it. */
const toPayload = (d: Draft) => ({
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
  submitterName: d.submitterName,
  submitterEmail: d.submitterEmail,
  submitterPhone: d.submitterPhone,
  consent: d.consent,
});

type Errors = Record<string, string | undefined>;

/**
 * The public submission form.
 *
 * Open to anybody, which is the point and also the risk: everything it sends is checked again on the
 * server, and nothing it sends is published until staff have read it. The form says so plainly, so
 * nobody is waiting for an event that is sitting in a queue.
 */
export function EventSubmitForm({ onDone }: { onDone?: () => void }) {
  const [d, setD] = useState<Draft>(EMPTY);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const set =
    <K extends keyof Draft>(k: K) =>
    (v: Draft[K]) => {
      setD((prev) => ({ ...prev, [k]: v }));
      setErrors((prev) => ({ ...prev, [k]: undefined }));
    };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const payload = toPayload(d);
    // Checked here so the person sees every problem at once, and again on the server because this
    // check runs on their device and can simply be skipped.
    const parsed = eventSubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.') || 'form';
        next[key === 'sports' ? 'sport' : key] ??= issue.message;
      }
      setErrors(next);
      setFormError('Please check the highlighted fields.');
      return;
    }
    setBusy(true);
    try {
      await submitEvent({ ...payload, [HONEYPOT_FIELD]: honeypot });
      setSent(true);
      onDone?.();
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        const next: Errors = {};
        for (const [k, v] of Object.entries(err.fields)) next[k === 'sports' ? 'sport' : k] = v?.[0];
        setErrors(next);
      }
      setFormError(
        err instanceof ApiError
          ? err.message
          : 'We could not send that. Check your connection and try again.',
      );
    }
    setBusy(false);
  };

  if (sent) {
    return (
      <div className="sb-card" role="status" style={{ padding: 24 }}>
        <h3>Thank you — we have your event</h3>
        <p className="sb-meta">
          A member of the SportBridge team reads every event before it goes on the site. We will email{' '}
          {d.submitterEmail} to let you know either way, usually within a couple of working days.
        </p>
        <button
          type="button"
          className="sb-btn"
          style={{ marginTop: 12 }}
          onClick={() => {
            setD(EMPTY);
            setSent(false);
          }}
        >
          Send another event
        </button>
      </div>
    );
  }

  const field = (key: keyof Draft, label: string, node: React.ReactNode, full = false) => (
    <div className={full ? 'sb-field full' : 'sb-field'}>
      <label htmlFor={`ev-${key}`}>{label}</label>
      {node}
      {errors[key] && (
        <span className="field-error" role="alert">
          {errors[key]}
        </span>
      )}
    </div>
  );

  return (
    <form className="sb-card sb-form-card" onSubmit={submit} noValidate>
      <div className="sb-section-title">
        <h3>Tell us about your event</h3>
      </div>
      <p className="sb-meta" style={{ marginTop: 0 }}>
        Anyone can list an event — a club, a school, a business or an organiser. Every event is read by the
        SportBridge team before it appears on the site, and we email you the outcome.
      </p>

      <div className="sb-form-grid">
        {field(
          'title',
          'Event name',
          <input
            id="ev-title"
            value={d.title}
            maxLength={120}
            onChange={(e) => set('title')(e.target.value)}
            placeholder="e.g. Milnerton Charity Golf Day"
          />,
          true,
        )}
        {field(
          'category',
          'Category',
          <select
            id="ev-category"
            value={d.category}
            onChange={(e) => set('category')(e.target.value as EventCategory)}
          >
            <option value="">Choose a category</option>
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
          <select id="ev-sport" value={d.sport} onChange={(e) => set('sport')(e.target.value as Sport)}>
            <option value="">Choose a sport</option>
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
            id="ev-startDate"
            type="date"
            value={d.startDate}
            onChange={(e) => set('startDate')(e.target.value)}
          />,
        )}
        {field(
          'endDate',
          'End date (if it runs over more than one day)',
          <input
            id="ev-endDate"
            type="date"
            value={d.endDate}
            onChange={(e) => set('endDate')(e.target.value)}
          />,
        )}
        {field(
          'startTime',
          'Start time (optional)',
          <input
            id="ev-startTime"
            type="time"
            value={d.startTime}
            onChange={(e) => set('startTime')(e.target.value)}
          />,
        )}
        {field(
          'venue',
          'Venue',
          <input
            id="ev-venue"
            value={d.venue}
            maxLength={120}
            onChange={(e) => set('venue')(e.target.value)}
            placeholder="e.g. Milnerton Golf Club"
          />,
        )}
        {field(
          'city',
          'City or town',
          <input id="ev-city" value={d.city} maxLength={60} onChange={(e) => set('city')(e.target.value)} />,
        )}
        {field(
          'province',
          'Province',
          <select
            id="ev-province"
            value={d.province}
            onChange={(e) => set('province')(e.target.value as Province)}
          >
            <option value="">Choose a province</option>
            {PROVINCES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>,
        )}
        {field(
          'organiserName',
          'Who is organising it?',
          <input
            id="ev-organiserName"
            value={d.organiserName}
            maxLength={120}
            onChange={(e) => set('organiserName')(e.target.value)}
            placeholder="Club, school, business or your own name"
          />,
        )}
        <div className="sb-field">
          <label htmlFor="ev-isFree">Entry</label>
          <select
            id="ev-isFree"
            value={d.isFree ? 'free' : 'paid'}
            onChange={(e) => set('isFree')(e.target.value === 'free')}
          >
            <option value="free">Free to enter</option>
            <option value="paid">There is a fee</option>
          </select>
        </div>
        {!d.isFree &&
          field(
            'priceZar',
            'Entry fee (R)',
            <input
              id="ev-priceZar"
              type="number"
              inputMode="numeric"
              min={1}
              value={d.priceZar}
              onChange={(e) => set('priceZar')(e.target.value)}
            />,
          )}
        {field(
          'link',
          'Tickets or RSVP link (optional)',
          <input
            id="ev-link"
            type="url"
            value={d.link}
            onChange={(e) => set('link')(e.target.value)}
            placeholder="https://"
          />,
          true,
        )}
        {field(
          'description',
          'About the event',
          <textarea
            id="ev-description"
            rows={5}
            maxLength={2000}
            value={d.description}
            onChange={(e) => set('description')(e.target.value)}
            placeholder="What happens, who it is for, and anything people need to bring or know."
          />,
          true,
        )}
      </div>

      <div className="sb-section-title" style={{ marginTop: 18 }}>
        <h3>How we reach you</h3>
      </div>
      <p className="sb-meta" style={{ marginTop: 0 }}>
        These details are only used to tell you whether your event was published. They are never shown on the
        site.
      </p>
      <div className="sb-form-grid">
        {field(
          'submitterName',
          'Your name',
          <input
            id="ev-submitterName"
            value={d.submitterName}
            maxLength={80}
            onChange={(e) => set('submitterName')(e.target.value)}
          />,
        )}
        {field(
          'submitterEmail',
          'Your email address',
          <input
            id="ev-submitterEmail"
            type="email"
            value={d.submitterEmail}
            onChange={(e) => set('submitterEmail')(e.target.value)}
          />,
        )}
        {field(
          'submitterPhone',
          'Your phone number (optional)',
          <input
            id="ev-submitterPhone"
            type="tel"
            value={d.submitterPhone}
            onChange={(e) => set('submitterPhone')(e.target.value)}
          />,
        )}
      </div>

      {/* Hidden from people, irresistible to scripts. Left out of the tab order and hidden from
          screen readers, so nobody who is actually filling the form can land on it by accident. */}
      <div
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }}
      >
        <label htmlFor={`ev-${HONEYPOT_FIELD}`}>Leave this field empty</label>
        <input
          id={`ev-${HONEYPOT_FIELD}`}
          name={HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="sb-field full" style={{ marginTop: 12 }}>
        <label htmlFor="ev-consent" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <input
            id="ev-consent"
            type="checkbox"
            checked={d.consent}
            onChange={(e) => set('consent')(e.target.checked)}
            style={{ marginTop: 4 }}
          />
          <span>
            I am happy for SportBridge to keep my contact details so you can tell me whether this event was
            published, and I confirm the details above are correct.
          </span>
        </label>
        {errors.consent && (
          <span className="field-error" role="alert">
            {errors.consent}
          </span>
        )}
      </div>

      <div className="sb-form-actions">
        {formError && (
          <span className="sb-form-status err" role="alert">
            {formError}
          </span>
        )}
        <button type="submit" className="sb-btn primary" disabled={busy}>
          {busy ? 'Sending…' : 'Send event for review'}
        </button>
      </div>
    </form>
  );
}

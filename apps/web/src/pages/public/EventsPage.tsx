import { useRef, useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import {
  EVENT_CATEGORIES,
  PROVINCES,
  SPORTS,
  filterEvents,
  formatEventDates,
  formatEventPrice,
  type EventCategory,
  type EventWithId,
  type Province,
  type Sport,
} from '@sportbridge/shared';
import { EventSubmitForm } from '../../features/events/EventSubmitForm';
import { useApprovedEvents } from '../../features/events/eventsService';

/**
 * The public events page.
 *
 * Everything here is visible signed out, including the form: an event organiser is usually not a
 * SportBridge member and should not have to become one to tell people about a fun run.
 */
export default function EventsPage() {
  const [open, setOpen] = useState(false);
  const [sport, setSport] = useState<Sport | ''>('');
  const [province, setProvince] = useState<Province | ''>('');
  const [category, setCategory] = useState<EventCategory | ''>('');
  const formRef = useRef<HTMLDivElement>(null);
  const state = useApprovedEvents();

  const openForm = () => {
    setOpen(true);
    // The form is below the fold on most screens; without this the button looks like it did nothing.
    // Called only if it is really there: scrollIntoView is missing in some environments, and this
    // page already learned once, elsewhere, what an unguarded scroll call costs.
    requestAnimationFrame(() => {
      const el = formRef.current;
      if (typeof el?.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <section className="page active" id="events">
      <div className="section soft">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">SPORTBRIDGE EVENTS</span>
            <h2>Events, competitions &amp; experiences</h2>
            <p>
              Discover sporting events, golf days, tournaments, races, clinics, sports days and community
              activities. Clubs, schools, businesses and event organisers can list their own events for the
              SportBridge community.
            </p>
          </div>

          <div className="feature-grid events-intro">
            <article className="why-card">
              <h3>Discover events</h3>
              <p>Find activities, competitions and experiences by sport, province and date.</p>
            </article>
            <article className="why-card">
              <h3>List an event</h3>
              <p>
                Anyone can submit an event — no account needed. Our team checks every one before it appears,
                and emails you either way.
              </p>
            </article>
            <article className="why-card">
              <h3>Event categories</h3>
              <p>{EVENT_CATEGORIES.join(' · ')}</p>
            </article>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', margin: '28px 0 8px' }}>
            <button type="button" className="btn green" onClick={openForm} aria-expanded={open}>
              List or promote an event →
            </button>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>What&apos;s coming up</h2>
            <p>Upcoming events, soonest first.</p>
          </div>

          <div className="sb-form-grid" style={{ marginBottom: 18 }}>
            <div className="sb-field">
              <label htmlFor="ev-filter-sport">Filter by sport</label>
              <select id="ev-filter-sport" value={sport} onChange={(e) => setSport(e.target.value as Sport)}>
                <option value="">All sports</option>
                {SPORTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="sb-field">
              <label htmlFor="ev-filter-province">Filter by province</label>
              <select
                id="ev-filter-province"
                value={province}
                onChange={(e) => setProvince(e.target.value as Province)}
              >
                <option value="">All provinces</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="sb-field">
              <label htmlFor="ev-filter-category">Filter by category</label>
              <select
                id="ev-filter-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
              >
                <option value="">All categories</option>
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <EventList state={state} sport={sport} province={province} category={category} onList={openForm} />
        </div>
      </div>

      <div className="section soft" ref={formRef}>
        <div className="wrap">
          {open ? (
            <EventSubmitForm />
          ) : (
            <div className="section-head">
              <h2>Have an event of your own?</h2>
              <p>
                <button type="button" className="btn green" onClick={openForm}>
                  List or promote an event →
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function EventList({
  state,
  sport,
  province,
  category,
  onList,
}: {
  state: ReturnType<typeof useApprovedEvents>;
  sport: Sport | '';
  province: Province | '';
  category: EventCategory | '';
  onList: () => void;
}) {
  if (state.status === 'loading') return <p className="meta">Loading events…</p>;
  if (state.status === 'error')
    return (
      <p className="meta" role="alert">
        {state.message}
      </p>
    );

  const items = filterEvents(state.data, { sport, province, category });
  if (!items.length) {
    const filtered = Boolean(sport || province || category);
    return (
      <div className="op-card" style={{ padding: 24, textAlign: 'center' }}>
        <h3>{filtered ? 'No events match that' : 'No events listed yet'}</h3>
        <p className="meta">
          {filtered
            ? 'Try a different sport, province or category.'
            : 'Clubs, schools and organisers are adding events now. Yours could be the first.'}
        </p>
        {!filtered && (
          <button className="btn green" type="button" onClick={onList} style={{ marginTop: 12 }}>
            List an event
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="feature-grid">
      {items.map((e) => (
        <EventCard key={e.id} event={e} />
      ))}
    </div>
  );
}

function EventCard({ event: e }: { event: EventWithId }) {
  return (
    <article className="op-card">
      <div className="op-body">
        <span className="tag">{e.category.toUpperCase()}</span>
        <h3>{e.title}</h3>
        <div className="meta">
          {e.organiserName}
          <br />
          <MapPin className="icon" aria-hidden="true" /> {e.venue}, {e.city}
          <br />
          <Calendar className="icon" aria-hidden="true" /> {formatEventDates(e)}
          {e.startTime ? ` · ${e.startTime}` : ''} · {formatEventPrice(e)}
        </div>
        <p className="meta" style={{ whiteSpace: 'pre-line' }}>
          {e.description}
        </p>
        {e.link && (
          <div className="op-footer">
            {/* An anonymous submitter's link: never let the target page reach back into this one. */}
            <a className="link" href={e.link} target="_blank" rel="noopener noreferrer nofollow ugc">
              Tickets &amp; details →
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

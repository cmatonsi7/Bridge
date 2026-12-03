import { useRef, useState } from 'react';
import { Calendar, Clock, MapPin, Megaphone, Search, Shapes, Ticket } from 'lucide-react';
import { listingImage } from '../../features/listings/listingImage';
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
      <div className="ev-hero">
        <img className="ev-hero-img" src="/images/community.webp" alt="" />
        <div className="ev-hero-body wrap">
          <span className="eyebrow">SPORTBRIDGE EVENTS</span>
          <h2>Events, competitions &amp; experiences</h2>
          <p>Golf days, tournaments, fun runs, clinics and community sport near you.</p>
          <div className="hero-actions">
            <a className="btn gold" href="#ev-list">
              See what&apos;s on
            </a>
            <button type="button" className="btn light" onClick={openForm} aria-expanded={open}>
              List or promote an event →
            </button>
          </div>
        </div>
      </div>

      <div className="section soft">
        <div className="wrap">
          <div className="ev-intro">
            <article className="why-card ev-intro-card">
              <img src="/images/athletes.webp" alt="" />
              <div>
                <span className="ev-ico">
                  <Search className="icon" aria-hidden="true" />
                </span>
                <h3>Discover events</h3>
                <p>Filter by sport, province and date.</p>
              </div>
            </article>
            <article className="why-card ev-intro-card">
              <img src="/images/schools.webp" alt="" />
              <div>
                <span className="ev-ico gold">
                  <Megaphone className="icon" aria-hidden="true" />
                </span>
                <h3>List an event</h3>
                <p>No account needed. We check each one and email you.</p>
              </div>
            </article>
            <article className="why-card ev-intro-card">
              <img src="/images/camp.webp" alt="" />
              <div>
                <span className="ev-ico">
                  <Shapes className="icon" aria-hidden="true" />
                </span>
                <h3>Event categories</h3>
                <p className="ev-chips">
                  {EVENT_CATEGORIES.map((c) => (
                    <span key={c} className={`ev-chip ${catClass(c)}`}>
                      {c}
                    </span>
                  ))}
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>

      <div className="section" id="ev-list">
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
    <div className="ev-grid">
      {items.map((e) => (
        <EventCard key={e.id} event={e} />
      ))}
    </div>
  );
}

const CAT_CLASS: Record<EventCategory, string> = {
  Tournament: 'c-green',
  'Golf day': 'c-gold',
  'Sports festival': 'c-sky',
  'Fun run': 'c-coral',
  Clinic: 'c-violet',
  'Community sport': 'c-teal',
  'Brand activation': 'c-pink',
};
const catClass = (c: EventCategory) => CAT_CLASS[c] ?? 'c-green';

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function EventCard({ event: e }: { event: EventWithId }) {
  const [, m, d] = e.startDate.split('-').map(Number);
  return (
    <article className="ev-card">
      <div className="ev-card-img">
        <img src={listingImage(e.sports)} alt="" loading="lazy" />
        <span className="ev-date" aria-hidden="true">
          <b>{d}</b>
          <small>{MON[(m ?? 1) - 1]}</small>
        </span>
        <span className={`ev-chip ${catClass(e.category)}`}>{e.category}</span>
        <span className={`ev-price${e.isFree ? ' free' : ''}`}>{formatEventPrice(e)}</span>
      </div>
      <div className="ev-card-body">
        <h3>{e.title}</h3>
        <p className="ev-org">{e.organiserName}</p>
        <ul className="ev-facts">
          <li>
            <MapPin className="icon" aria-hidden="true" /> {e.venue}, {e.city}
          </li>
          <li>
            <Calendar className="icon" aria-hidden="true" /> {formatEventDates(e)}
            {e.startTime && (
              <>
                {' '}
                <Clock className="icon" aria-hidden="true" /> {e.startTime}
              </>
            )}
          </li>
        </ul>
        <p className="ev-desc">{e.description}</p>
        <div className="ev-sports">
          {e.sports.map((sp) => (
            <span key={sp}>{sp}</span>
          ))}
        </div>
        {e.link && (
          <a className="ev-link" href={e.link} target="_blank" rel="noopener noreferrer nofollow ugc">
            <Ticket className="icon" aria-hidden="true" /> Tickets &amp; details →
          </a>
        )}
      </div>
    </article>
  );
}

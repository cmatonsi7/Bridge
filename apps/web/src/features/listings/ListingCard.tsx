import { useNavigate } from 'react-router-dom';
import { Building2, CalendarDays, Clock, Heart, MapPin } from 'lucide-react';
import { formatDate, formatPrice } from '@sportbridge/shared';
import type { ListingWithId } from './listingsService';
import { listingImage } from './listingImage';
import { deadlineLabel } from './deadline';

/** In-app listing card: photo, type tag, the facts that decide it, and one action. */
export function ListingCard({
  listing: l,
  saved,
  onToggleSave,
}: {
  listing: ListingWithId;
  saved?: boolean;
  onToggleSave?: () => void;
}) {
  const navigate = useNavigate();
  const dates = l.startDate
    ? `${formatDate(l.startDate)}${l.endDate ? ` – ${formatDate(l.endDate)}` : ''}`
    : null;
  const deadline = deadlineLabel(l.deadline);
  return (
    <article className="sb-card sb-op-card">
      <div className="sb-op-img">
        <img src={listingImage(l.sports)} alt="" loading="lazy" />
        <span className="sb-tag">{l.type.toUpperCase()}</span>
        {onToggleSave && (
          <button
            type="button"
            className="sb-bookmark"
            aria-pressed={!!saved}
            aria-label={saved ? `Remove ${l.title} from saved` : `Save ${l.title}`}
            onClick={onToggleSave}
          >
            <Heart className="icon" aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>
      <div className="sb-op-body">
        {/* h2, not h3: the first heading after the page's own h1, with no h2 section title in
            between. Size comes from .sb-op-body h2 in pages.css, so both tags look the same. */}
        <h2>{l.title}</h2>
        <div className="sb-op-facts">
          <span>
            <Building2 className="icon" aria-hidden="true" />
            <span className="sb-fact-text">{l.orgName}</span>
            {!l.orgVerified && <span className="v-badge pending">Not yet verified</span>}
          </span>
          <span>
            <MapPin className="icon" aria-hidden="true" />
            <span className="sb-fact-text">
              {l.city}, {l.province}
            </span>
          </span>
          <span>
            <CalendarDays className="icon" aria-hidden="true" />
            <span className="sb-fact-text">{dates ?? `Closes ${formatDate(l.deadline)}`}</span>
          </span>
        </div>
        <div className="sb-tags">
          <span className={`sb-countdown is-${deadline.tone}`}>
            <Clock className="icon" aria-hidden="true" width={13} height={13} />
            {deadline.text}
          </span>
          {l.sports.map((s) => (
            <span className="sb-pill is-sport" key={s}>
              {s}
            </span>
          ))}
          <span className="sb-pill">
            Ages {l.ageMin}–{l.ageMax}
          </span>
          <span className={l.isFree ? 'sb-pill is-free' : 'sb-pill'}>{formatPrice(l)}</span>
        </div>
        <div className="sb-op-footer">
          <button type="button" className="sb-btn primary" onClick={() => navigate(`/app/listings/${l.id}`)}>
            View details
          </button>
        </div>
      </div>
    </article>
  );
}

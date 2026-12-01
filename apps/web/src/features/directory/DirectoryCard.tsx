import { useNavigate } from 'react-router-dom';
import { Building2, ClipboardList, MapPin, UserRound } from 'lucide-react';
import type { DirectoryEntry } from './directoryService';

const ROLE_LABEL = { athlete: 'Athlete', coach: 'Coach', organisation: 'Organisation' } as const;

export function DirectoryCard({ entry: e }: { entry: DirectoryEntry }) {
  const navigate = useNavigate();
  const Icon = e.role === 'organisation' ? Building2 : e.role === 'coach' ? ClipboardList : UserRound;
  const initials = e.displayName
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div className="sb-card sb-person-card">
      <div className="sb-person-top">
        <div className="sb-avatar" aria-hidden="true">
          {initials}
        </div>
        <div style={{ minWidth: 0 }}>
          {/* h2, not h3: it's the first heading after the page's h1 (no h2 section title here).
              pages.css gives it the size it had as an h3, so promoting the tag changes nothing
              visually. */}
          <h2>{e.displayName}</h2>
          <p className="sb-person-role">
            <Icon className="icon" aria-hidden="true" /> {ROLE_LABEL[e.role]}
          </p>
        </div>
      </div>
      {e.role === 'organisation' && e.verified === true && (
        <p style={{ margin: '0 0 10px' }}>
          <span className="v-badge ok">Verified organisation</span>
        </p>
      )}
      {e.role === 'organisation' && e.verified === false && (
        <p style={{ margin: '0 0 10px' }}>
          <span className="v-badge pending">
            {e.claimed === false ? 'Added by SportBridge' : 'Not yet verified'}
          </span>
        </p>
      )}
      {e.headline && <p className="sb-meta">{e.headline}</p>}
      <p className="sb-meta" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <MapPin className="icon" aria-hidden="true" width={14} height={14} />
        {[e.city, e.province].filter(Boolean).join(', ') || 'Location not added'}
      </p>
      {(e.sports.length > 0 || e.tags.length > 0) && (
        <div className="sb-pill-row" style={{ marginTop: 10 }}>
          {e.sports.map((s) => (
            <span className="sb-pill is-sport" key={s}>
              {s}
            </span>
          ))}
          {e.tags.slice(0, 3).map((t) => (
            <span className="sb-pill" key={t}>
              {t}
            </span>
          ))}
        </div>
      )}
      <div className="sb-person-foot">
        <button type="button" className="sb-btn primary" onClick={() => navigate(`/app/directory/${e.uid}`)}>
          View profile
        </button>
      </div>
    </div>
  );
}

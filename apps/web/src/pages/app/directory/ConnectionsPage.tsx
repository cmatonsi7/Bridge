import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Handshake, UserPlus } from 'lucide-react';
import type { ConnectionStatus } from '@sportbridge/shared';
import { useSignedInRole, useSignedInUser } from '../../../features/account/useSignedInUser';
import { EmptyState } from '../../../components/EmptyState';
import { useMyChildren } from '../../../features/guardian/guardianService';
import {
  acceptConnection,
  declineConnection,
  endConnection,
  useAthleteConnections,
  useCoachConnections,
  type ConnectionWithId,
} from '../../../features/directory/directoryService';
import { ApiError } from '../../../lib/apiClient';
import { BootScreen } from '../../../app/guards';

const BADGE: Record<ConnectionStatus, { label: string; cls: string }> = {
  pending: { label: 'Awaiting a decision', cls: 'pending' },
  accepted: { label: 'Connected', cls: 'ok' },
  declined: { label: 'Declined', cls: 'pending' },
  ended: { label: 'Ended', cls: 'pending' },
};

function Row({
  c,
  side,
  canAnswer,
}: {
  c: ConnectionWithId;
  side: 'coach' | 'athlete' | 'guardian';
  canAnswer: boolean;
}) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const who = side === 'coach' ? c.athleteName : c.coachName;
  const run = async (what: 'accept' | 'decline' | 'end') => {
    if (what === 'end' && !window.confirm(`End the connection with ${who}?`)) return;
    setBusy(what);
    setError('');
    try {
      await (what === 'accept'
        ? acceptConnection(c.id)
        : what === 'decline'
          ? declineConnection(c.id)
          : endConnection(c.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    } finally {
      setBusy('');
    }
  };
  const initials = who
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div className="sb-card sb-person-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div className="sb-person-top" style={{ marginBottom: 0 }}>
          <div className="sb-avatar" aria-hidden="true">
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            {/* h2, not h3: the first heading after the page's own h1, with no h2 section title in
                between. pages.css pins the size, so promoting the tag changes nothing visually. */}
            <h2>{who}</h2>
            <p className="sb-person-role">
              {side === 'coach' ? 'Athlete' : 'Coach'}
              {side === 'guardian' ? ` · for ${c.athleteName}` : ''}
              {c.athleteIsMinor && side === 'coach' ? ' · Under 18' : ''}
            </p>
          </div>
        </div>
        <span className={`v-badge ${BADGE[c.status].cls}`}>{BADGE[c.status].label}</span>
      </div>
      {c.message && (
        <p className="sb-meta" style={{ marginTop: 8 }}>
          “{c.message}”
        </p>
      )}
      {c.status === 'pending' && !canAnswer && side === 'athlete' && c.athleteIsMinor && (
        <p className="sb-field-hint" style={{ marginTop: 8 }}>
          Your parent or guardian will decide on this request.
        </p>
      )}
      {error && (
        <p className="sb-form-status err" role="alert">
          {error}
        </p>
      )}
      <div className="sb-form-actions" style={{ justifyContent: 'flex-start' }}>
        {c.status === 'pending' && canAnswer && (
          <>
            <button
              type="button"
              className="sb-btn primary"
              disabled={!!busy}
              onClick={() => void run('accept')}
            >
              {busy === 'accept' ? 'Accepting…' : 'Accept'}
            </button>
            <button type="button" className="sb-btn" disabled={!!busy} onClick={() => void run('decline')}>
              {busy === 'decline' ? 'Declining…' : 'Decline'}
            </button>
          </>
        )}
        {c.status === 'accepted' && (
          <>
            {/* The conversation lives on the Messages page; this is the obvious way in from here. */}
            <Link className="sb-btn primary" to="/app/messages">
              Message
            </Link>
            <button type="button" className="sb-btn" disabled={!!busy} onClick={() => void run('end')}>
              {busy === 'end' ? 'Ending…' : 'End connection'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Connections, shown from the signed-in person's side: coach, athlete, or parent acting for a child. */
export default function ConnectionsPage() {
  const navigate = useNavigate();
  const me = useSignedInUser();
  // Role comes from useSignedInRole, which reads the ID token claim directly and is available
  // the moment sign-in resolves. `me` also waits on the Firestore profile doc, which this page
  // doesn't otherwise need — reading the role this way instead lets the queries below start a
  // full round trip earlier than waiting on `me` would have (the real source of this page's
  // extra delay for guardians, who need a second query — for their child's connections — once
  // the first one resolves).
  const { uid, role } = useSignedInRole();
  const coach = useCoachConnections(role === 'coach' ? uid : undefined);
  const athlete = useAthleteConnections(role === 'athlete' ? uid : undefined);
  const children = useMyChildren(role === 'guardian' ? uid : undefined);
  const firstChild = children.status === 'ready' ? children.data[0] : undefined;
  const childConnections = useAthleteConnections(firstChild?.athleteUid);

  if (!me) return null;
  if (role === 'coach') {
    if (coach.status === 'loading') return <BootScreen label="Loading connections…" />;
    if (coach.status === 'error')
      return (
        <div className="sb-card sb-empty" role="alert">
          {coach.message}
        </div>
      );
    const live = coach.data.filter((c) => c.status === 'accepted');
    return (
      <section className="sb-page active sb-dash" id="sb-page-connections">
        <div className="sb-page-head">
          <div>
            <div className="sb-kicker">YOUR ATHLETES</div>
            <h1>My Athletes</h1>
            <p>Athletes you are connected to, and requests you have sent.</p>
            <div className="dashboard-context">
              {live.length} connected · {coach.data.filter((c) => c.status === 'pending').length} awaiting a
              decision
            </div>
          </div>
          <button type="button" className="sb-btn primary" onClick={() => navigate('/app/directory')}>
            Find athletes
          </button>
        </div>
        {coach.data.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title="You haven’t asked to connect with anyone yet"
            action={{ label: 'Search the directory', onClick: () => navigate('/app/directory') }}
          >
            Find an athlete in the Talent Directory and send a request. If they are under 18 their parent
            decides, not the athlete.
          </EmptyState>
        ) : (
          <div className="sb-card-list" style={{ display: 'grid', gap: 12 }}>
            {coach.data.map((c) => (
              <Row key={c.id} c={c} side="coach" canAnswer={false} />
            ))}
          </div>
        )}
      </section>
    );
  }

  const isGuardian = role === 'guardian';
  const state = isGuardian ? childConnections : athlete;
  const title = isGuardian ? 'Coach requests for your children' : 'Coaches';
  if ((isGuardian && children.status === 'loading') || state.status === 'loading')
    return <BootScreen label="Loading connections…" />;
  if (state.status === 'error')
    return (
      <div className="sb-card sb-empty" role="alert">
        {state.message}
      </div>
    );

  return (
    <section className="sb-page active sb-dash" id="sb-page-connections">
      <div className="sb-page-head">
        <div>
          <div className="sb-kicker">CONNECTIONS</div>
          <h1>{title}</h1>
          <p>
            {isGuardian
              ? 'Coaches who have asked to connect with your children. You decide, not your child.'
              : 'Coaches who have asked to connect with you.'}
          </p>
        </div>
      </div>
      {isGuardian && children.status === 'ready' && children.data.length > 1 && (
        <p className="sb-field-hint" style={{ marginBottom: 12 }}>
          Showing requests for {firstChild?.athleteName}. Open each child’s page to see theirs.
        </p>
      )}
      {state.data.length === 0 ? (
        <EmptyState icon={Handshake} title="No coach requests yet">
          When a coach asks to connect, the request appears here with their message, and nothing happens until
          it is accepted.
        </EmptyState>
      ) : (
        <div className="sb-card-list" style={{ display: 'grid', gap: 12 }}>
          {state.data.map((c) => (
            <Row
              key={c.id}
              c={c}
              side={isGuardian ? 'guardian' : 'athlete'}
              canAnswer={isGuardian ? true : !c.athleteIsMinor}
            />
          ))}
        </div>
      )}
    </section>
  );
}

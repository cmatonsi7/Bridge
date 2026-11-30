import { useNavigate, Navigate } from 'react-router-dom';
import { Hand } from 'lucide-react';
import { ROLE_LABELS } from '@sportbridge/shared';
import { effectiveRole, useAuth } from '../../features/auth/AuthProvider';
import { AthleteDashboardProgress } from '../../features/athlete/AthleteDashboardProgress';
import { AthleteGuardianNotice } from '../../features/guardian/AthleteGuardianNotice';
import { GuardianDashboard } from '../../features/guardian/GuardianDashboard';
import { CoachDashboard } from '../../features/coach/CoachDashboard';
import { OrgDashboard } from '../../features/organisation/OrgDashboard';

const COPY = {
  athlete:
    'Keep pushing. Opportunities are out there. Discover programmes, connect with coaches and keep your sporting profile up to date.',
  guardian:
    "Follow your children's sporting journeys, manage consent and stay on top of upcoming activities.",
  coach: 'Support your athletes’ development, manage sessions and keep your coaching profile up to date.',
  organisation: 'Manage your organisation profile, programmes, opportunities and connected users.',
  admin: 'Oversee SportBridge users, opportunities, programmes and moderation.',
} as const;

/** Phase 1 dashboard: real identity and account state inside the prototype's hero. Role dashboards arrive in Phase 2. */
export default function DashboardPage() {
  const { state } = useAuth();
  const navigate = useNavigate();
  if (state.status !== 'signedIn') return null;
  const role = effectiveRole(state.claims) ?? 'athlete';
  const profile = typeof state.profile === 'object' ? state.profile : null;
  const firstName = profile?.firstName ?? state.user.displayName?.split(' ')[0] ?? '';
  const restricted = profile?.status === 'restricted';

  // Staff have no personal dashboard: the Admin Overview is their home.
  if (role === 'admin') return <Navigate to="/app/admin" replace />;

  if (role === 'organisation') {
    return <OrgDashboard />;
  }

  if (role === 'coach') {
    return <CoachDashboard uid={state.user.uid} firstName={firstName} />;
  }

  if (role === 'guardian') {
    return <GuardianDashboard uid={state.user.uid} email={state.user.email ?? ''} firstName={firstName} />;
  }

  return (
    <section className="sb-page active sb-dash" id="sb-page-dashboard">
      <div className="sb-hero">
        <div>
          <div className="sb-kicker" style={{ color: '#F5B900' }}>
            YOUR SPORTING JOURNEY
          </div>
          <h2>
            Welcome, {firstName} <Hand className="icon" aria-hidden="true" />
          </h2>
          <p>{COPY[role]}</p>
          <div className="sb-hero-actions">
            <button className="sb-btn gold" type="button" onClick={() => navigate('/opportunities')}>
              Explore Opportunities
            </button>
            <button className="sb-btn" type="button" onClick={() => navigate('/app/profile')}>
              View Profile
            </button>
          </div>
        </div>
        <div className="sb-mini-card">
          <b>{ROLE_LABELS[role]}</b>
          <span className={restricted ? 'is-pending' : undefined}>
            {restricted ? 'Awaiting guardian' : 'Account active'}
          </span>
        </div>
      </div>

      {restricted && <AthleteGuardianNotice uid={state.user.uid} />}

      <AthleteDashboardProgress uid={state.user.uid} />
    </section>
  );
}

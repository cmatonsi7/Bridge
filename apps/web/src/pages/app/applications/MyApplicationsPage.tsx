import { useNavigate } from 'react-router-dom';
import { useSignedInUser } from '../../../features/account/useSignedInUser';
import { useApplicationsBy } from '../../../features/applications/applicationsService';
import { ClipboardList } from 'lucide-react';
import { ApplicationRow } from '../../../features/applications/ApplicationRow';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonRows } from '../../../components/Skeleton';

/** Athlete: every application they've made, with status and withdraw. */
export default function MyApplicationsPage() {
  const navigate = useNavigate();
  const me = useSignedInUser();
  const apps = useApplicationsBy(me?.uid);
  const head = (title: React.ReactNode) => (
    <div className="sb-page-head">
      <div>
        <div className="sb-kicker">YOUR SUBMISSIONS</div>
        <h1>My Applications</h1>
        <p>Track applications, deadlines and status updates in one place.</p>
        {title}
      </div>
    </div>
  );
  if (apps.status === 'loading')
    return (
      <section className="sb-page active sb-dash" id="sb-page-applications">
        {head(null)}
        <SkeletonRows count={3} label="Loading your applications…" />
      </section>
    );
  if (apps.status === 'error')
    return (
      <section className="sb-page active sb-dash" id="sb-page-applications">
        {head(null)}
        <div className="sb-card sb-empty" role="alert">
          {apps.message}
        </div>
      </section>
    );
  const live = apps.data.filter((a) => a.status !== 'withdrawn');
  return (
    <section className="sb-page active sb-dash" id="sb-page-applications">
      {head(
        apps.data.length > 0 ? (
          <div className="dashboard-context">
            {live.length} active · {apps.data.filter((a) => a.status === 'accepted').length} accepted
          </div>
        ) : null,
      )}
      {apps.data.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="You haven’t applied to anything yet"
          action={{ label: 'Browse opportunities', onClick: () => navigate('/app/opportunities') }}
        >
          Once you apply, each application appears here with how far it has got — sent, shortlisted or
          answered — so you never have to chase anyone to find out.
        </EmptyState>
      ) : (
        <div className="sb-card-list" style={{ display: 'grid', gap: 12 }}>
          {apps.data.map((a) => (
            <ApplicationRow key={a.id} app={a} />
          ))}
        </div>
      )}
    </section>
  );
}

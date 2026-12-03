import { useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../../components/EmptyState';

/**
 * An address under /app that matches no section. Without this the router rendered
 * an empty outlet, so a mistyped or out-of-date link left the person on a blank page
 * with the menu beside it and nothing to read.
 */
export default function AppNotFoundPage() {
  const navigate = useNavigate();
  return (
    <section className="sb-page active sb-dash" id="sb-page-not-found">
      <div className="sb-page-head">
        <span className="sb-eyebrow">NOT FOUND</span>
        <h1>We couldn’t find that page</h1>
        <p>The link may be out of date, or the page may have moved.</p>
      </div>
      <div className="sb-card">
        <EmptyState
          icon={Compass}
          title="Nothing at this address"
          action={{ label: 'Go to your dashboard', onClick: () => navigate('/app') }}
        >
          Check the address, or pick a section from the menu to carry on.
        </EmptyState>
      </div>
    </section>
  );
}

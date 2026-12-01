import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  DIRECTORY_ROLES,
  PROVINCES,
  SPORTS,
  filterDirectory,
  type DirectoryFilters,
  type DirectoryRole,
} from '@sportbridge/shared';
import { Users, SearchX } from 'lucide-react';
import { useSignedInUser } from '../../../features/account/useSignedInUser';
import { useDirectory } from '../../../features/directory/directoryService';
import { DirectoryCard } from '../../../features/directory/DirectoryCard';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonPersonCards } from '../../../components/Skeleton';

const ROLE_LABEL: Record<DirectoryRole, string> = {
  athlete: 'Athletes',
  coach: 'Coaches',
  organisation: 'Organisations',
};

/** Talent Directory: only people who chose to be listed. Under-18 athletes never appear. */
export default function DirectoryPage() {
  const me = useSignedInUser();
  // Children see coaches and organisations only (the security rules enforce this as well).
  const childView = !!me?.user.isMinor;
  const dir = useDirectory(childView);
  const [f, setF] = useState<DirectoryFilters>({});
  const head = (
    <div className="sb-page-head">
      <div>
        <div className="sb-kicker">DISCOVER PEOPLE</div>
        <h1>Talent Directory</h1>
        <p>Explore athletes, coaches and organisations who have chosen to be listed.</p>
      </div>
    </div>
  );
  if (dir.status === 'loading')
    return (
      <section className="sb-page active sb-dash" id="sb-page-directory">
        {head}
        <SkeletonPersonCards label="Loading the directory…" />
      </section>
    );
  if (dir.status === 'error')
    return (
      <section className="sb-page active sb-dash" id="sb-page-directory">
        {head}
        <div className="sb-card sb-empty" role="alert">
          {dir.message}
        </div>
      </section>
    );
  const items = filterDirectory(dir.data, f);
  const set = <K extends keyof DirectoryFilters>(k: K, v: DirectoryFilters[K]) => setF({ ...f, [k]: v });

  return (
    <section className="sb-page active sb-dash" id="sb-page-directory">
      {head}
      <div className="sb-filterbar">
        <div className="sb-page-search">
          <Search className="icon" aria-hidden="true" />
          <input
            aria-label="Search the directory"
            placeholder="Search names, sports or towns…"
            value={f.query ?? ''}
            onChange={(e) => set('query', e.target.value)}
          />
        </div>
      </div>
      <div className="sb-filters" aria-label="Filters">
        <div className="sb-filter-row">
          <label className="sr-only" htmlFor="d-role">
            Role
          </label>
          <select
            id="d-role"
            className={f.role ? 'sb-input is-set' : 'sb-input'}
            value={f.role ?? ''}
            onChange={(e) => set('role', e.target.value as DirectoryRole | '')}
          >
            <option value="">Everyone</option>
            {DIRECTORY_ROLES.filter((r) => !(childView && r === 'athlete')).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="d-sport">
            Sport
          </label>
          <select
            id="d-sport"
            className={f.sport ? 'sb-input is-set' : 'sb-input'}
            value={f.sport ?? ''}
            onChange={(e) => set('sport', e.target.value as never)}
          >
            <option value="">All sports</option>
            {SPORTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="d-prov">
            Province
          </label>
          <select
            id="d-prov"
            className={f.province ? 'sb-input is-set' : 'sb-input'}
            value={f.province ?? ''}
            onChange={(e) => set('province', e.target.value as never)}
          >
            <option value="">All provinces</option>
            {PROVINCES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="sb-result-count" role="status">
        {items.length} {items.length === 1 ? 'result' : 'results'}
      </p>
      {dir.data.length === 0 ? (
        <EmptyState icon={Users} title="Nobody is listed yet">
          People appear here once they turn on discoverability in their settings. For safety, athletes under
          18 are never listed.
        </EmptyState>
      ) : items.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No one matches that search"
          action={{ label: 'Clear filters', onClick: () => setF({}) }}
        >
          There {dir.data.length === 1 ? 'is' : 'are'} {dir.data.length} listed in total. Try a different
          name, sport or province.
        </EmptyState>
      ) : (
        <div className="sb-grid-3 sb-fade-key" key={JSON.stringify(f)}>
          {items.map((e) => (
            <DirectoryCard key={e.id} entry={e} />
          ))}
        </div>
      )}
    </section>
  );
}

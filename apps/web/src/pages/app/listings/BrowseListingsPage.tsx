import { useState } from 'react';
import { CalendarRange, Search, SearchX, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { filterListings, type ListingFilters as Filters, type ListingKind } from '@sportbridge/shared';
import { usePublishedListings } from '../../../features/listings/listingsService';
import { ListingCard } from '../../../features/listings/ListingCard';
import { ListingFilters } from '../../../features/listings/ListingFilters';
import { useSaveToggle } from '../../../features/listings/useSaveToggle';
import { useSignedInUser } from '../../../features/account/useSignedInUser';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonMediaCards } from '../../../components/Skeleton';

const COPY: Record<
  ListingKind,
  { kicker: string; title: string; text: string; noun: string; empty: string }
> = {
  opportunity: {
    kicker: 'DISCOVER',
    title: 'Opportunities',
    text: 'Find trials, scholarships, bursaries, talent ID and more.',
    noun: 'opportunities',
    empty: 'Organisations post trials, bursaries and talent ID days here. New ones open every week.',
  },
  programme: {
    kicker: 'PROGRAMMES',
    title: 'Programmes',
    text: 'Find camps, academies and development programmes.',
    noun: 'programmes',
    empty: 'Academies and clubs post their camps and term programmes here as each intake opens.',
  },
};

export function BrowseListingsPage({ kind }: { kind: ListingKind }) {
  const me = useSignedInUser();
  const navigate = useNavigate();
  const listings = usePublishedListings(kind);
  const { ids, toggle } = useSaveToggle(me?.uid);
  const [filters, setFilters] = useState<Filters>({});
  const c = COPY[kind];

  const head = (
    <div className="sb-page-head">
      <div>
        <div className="sb-kicker">{c.kicker}</div>
        <h1>{c.title}</h1>
        <p>{c.text}</p>
      </div>
    </div>
  );

  if (listings.status === 'loading')
    return (
      <section className="sb-page active sb-dash" id={`sb-page-${kind}-browse`}>
        {head}
        <SkeletonMediaCards label={`Loading ${c.noun}…`} />
      </section>
    );
  if (listings.status === 'error')
    return (
      <section className="sb-page active sb-dash" id={`sb-page-${kind}-browse`}>
        {head}
        <div className="sb-card sb-empty" role="alert">
          {listings.message}
        </div>
      </section>
    );

  const items = filterListings(listings.data, filters);
  const total = filterListings(listings.data, {}).length;

  return (
    <section className="sb-page active sb-dash" id={`sb-page-${kind}-browse`}>
      {head}
      <div className="sb-filterbar">
        <div className="sb-page-search">
          <Search className="icon" aria-hidden="true" />
          <input
            aria-label={`Search ${c.noun}`}
            placeholder={`Search ${c.noun}, organisations or towns…`}
            value={filters.query ?? ''}
            onChange={(e) => setFilters({ ...filters, query: e.target.value })}
          />
        </div>
      </div>
      <ListingFilters value={filters} onChange={setFilters} />
      {total > 0 && (
        <p className="sb-result-count" role="status">
          Showing {items.length} of {total} open {total === 1 ? c.noun.replace(/s$/, '') : c.noun}
        </p>
      )}
      {total === 0 ? (
        <EmptyState
          icon={kind === 'programme' ? CalendarRange : Sparkles}
          title={`No ${c.noun} are open yet`}
          action={{ label: 'Browse the Talent Directory', onClick: () => navigate('/app/directory') }}
        >
          {c.empty}
        </EmptyState>
      ) : items.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Nothing matches those filters"
          action={{ label: 'Clear all filters', onClick: () => setFilters({}) }}
        >
          There {total === 1 ? 'is' : 'are'} {total} open {total === 1 ? c.noun.replace(/s$/, '') : c.noun} in
          total. Widening a filter or clearing the search will bring them back.
        </EmptyState>
      ) : (
        /* Keyed on the filters so a new result set fades in rather than snapping. */
        <div className="sb-grid-3 sb-fade-key" key={JSON.stringify(filters)}>
          {items.map((l) => (
            <ListingCard
              key={l.id}
              listing={l}
              saved={ids.has(l.id)}
              onToggleSave={me ? () => void toggle(l) : undefined}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export const BrowseOpportunitiesPage = () => <BrowseListingsPage kind="opportunity" />;
export const BrowseProgrammesPage = () => <BrowseListingsPage kind="programme" />;

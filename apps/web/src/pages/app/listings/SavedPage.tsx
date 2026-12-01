import { useNavigate } from 'react-router-dom';
import { useListing, type ListingWithId } from '../../../features/listings/listingsService';
import { ListingCard } from '../../../features/listings/ListingCard';
import { useSaveToggle } from '../../../features/listings/useSaveToggle';
import { Heart } from 'lucide-react';
import { useSignedInUser } from '../../../features/account/useSignedInUser';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonMediaCards } from '../../../components/Skeleton';
import type { SavedListingDoc } from '@sportbridge/shared';

function SavedItem({
  item,
  onToggle,
}: {
  item: SavedListingDoc & { id: string };
  onToggle: (l: ListingWithId) => void;
}) {
  const listing = useListing(item.listingId);
  if (listing.status === 'loading')
    return (
      <div className="sb-card sk-card has-img" aria-hidden="true">
        <div className="sk sk-img" />
        <div className="sk sk-line w-30" style={{ marginTop: 16 }} />
        <div className="sk sk-title" />
        <div className="sk sk-line w-70" />
      </div>
    );
  if (listing.status !== 'ready' || !listing.data) {
    return (
      <div className="sb-card" style={{ padding: 16 }}>
        {/* h2, matching the heading level ListingCard uses for a still-available saved listing's
            title, so this list has one consistent heading level either way. */}
        <h2 style={{ fontSize: 14 }}>{item.title}</h2>
        <p className="sb-meta">No longer available.</p>
        <button
          type="button"
          className="sb-btn"
          onClick={() =>
            onToggle({ id: item.listingId, kind: item.kind, title: item.title } as ListingWithId)
          }
        >
          Remove
        </button>
      </div>
    );
  }
  return <ListingCard listing={listing.data} saved onToggleSave={() => onToggle(listing.data!)} />;
}

export default function SavedPage() {
  const navigate = useNavigate();
  const me = useSignedInUser();
  const { saved, toggle } = useSaveToggle(me?.uid);
  const head = (
    <div className="sb-page-head">
      <div>
        <div className="sb-kicker">YOUR SHORTLIST</div>
        <h1>Saved</h1>
        <p>Keep track of opportunities and programmes you want to revisit.</p>
      </div>
    </div>
  );
  if (saved.status === 'loading')
    return (
      <section className="sb-page active sb-dash" id="sb-page-saved">
        {head}
        <SkeletonMediaCards count={3} label="Loading saved items…" />
      </section>
    );
  if (saved.status === 'error')
    return (
      <section className="sb-page active sb-dash" id="sb-page-saved">
        {head}
        <div className="sb-card sb-empty" role="alert">
          {saved.message}
        </div>
      </section>
    );
  const items = [...saved.data].sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  return (
    <section className="sb-page active sb-dash" id="sb-page-saved">
      {head}
      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet"
          action={{ label: 'Browse opportunities', onClick: () => navigate('/app/opportunities') }}
        >
          Tap the heart on any opportunity or programme and it waits for you here, so you can think it over
          before the closing date.
        </EmptyState>
      ) : (
        <div className="sb-grid-3">
          {items.map((i) => (
            <SavedItem key={i.id} item={i} onToggle={(l) => void toggle(l)} />
          ))}
        </div>
      )}
    </section>
  );
}

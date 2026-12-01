import type { ReactNode } from 'react';

/**
 * Loading placeholders shaped like the thing that is coming.
 *
 * A shimmering outline of the page tells someone it is on its way and roughly what it will be;
 * the word "Loading…" tells them only that nothing is there. Every skeleton is hidden from
 * assistive technology and announced once, by the wrapper's own status role.
 */
export function SkeletonList({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span className="sr-only" role="status">
        {label}
      </span>
      <div aria-hidden="true">{children}</div>
    </>
  );
}

/** Card with a photo on top: discovery grids (opportunities, programmes). */
export function SkeletonMediaCards({ count = 6, label }: { count?: number; label: string }) {
  return (
    <SkeletonList label={label}>
      <div className="sb-grid-3">
        {Array.from({ length: count }, (_, i) => (
          <div className="sb-card sk-card has-img" key={i}>
            <div className="sk sk-img" />
            <div className="sk sk-line w-30" style={{ marginTop: 16 }} />
            <div className="sk sk-title" />
            <div className="sk sk-line w-90" />
            <div className="sk sk-line w-70" />
            <div className="sk sk-btn" style={{ width: '100%', marginTop: 12 }} />
          </div>
        ))}
      </div>
    </SkeletonList>
  );
}

/** Card with an avatar and a few lines: directory, connections. */
export function SkeletonPersonCards({ count = 6, label }: { count?: number; label: string }) {
  return (
    <SkeletonList label={label}>
      <div className="sb-grid-3">
        {Array.from({ length: count }, (_, i) => (
          <div className="sb-card sk-card" key={i}>
            <div style={{ display: 'flex', gap: 13, alignItems: 'center', marginBottom: 14 }}>
              <div className="sk sk-avatar" />
              <div style={{ flex: 1 }}>
                <div className="sk sk-line w-70" />
                <div className="sk sk-line w-50" style={{ marginBottom: 0 }} />
              </div>
            </div>
            <div className="sk sk-line w-90" />
            <div className="sk sk-line w-50" />
            <div className="sk sk-btn" style={{ marginTop: 12 }} />
          </div>
        ))}
      </div>
    </SkeletonList>
  );
}

/** Plain stacked rows: lists and panels with no media. */
export function SkeletonRows({ count = 4, label }: { count?: number; label: string }) {
  return (
    <SkeletonList label={label}>
      {Array.from({ length: count }, (_, i) => (
        <div className="sb-card sk-card" key={i} style={{ marginBottom: 12 }}>
          <div className="sk sk-line w-50" />
          <div className="sk sk-line w-90" style={{ marginBottom: 0 }} />
        </div>
      ))}
    </SkeletonList>
  );
}

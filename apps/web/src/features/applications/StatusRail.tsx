import { Check, Dot, X } from 'lucide-react';
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from '@sportbridge/shared';

/**
 * Where an application has got to, as a path rather than a single word.
 *
 * "Shortlisted" on its own says nothing about what has already happened or what is still to
 * come. The rail shows both. An application that ended — declined or withdrawn — greys the
 * steps it never reached instead of pretending they are still ahead.
 */
const STEPS = ['submitted', 'shortlisted', 'accepted'] as const;

export function StatusRail({ status }: { status: ApplicationStatus }) {
  const ended = status === 'declined' || status === 'withdrawn';
  // How far along the path the application got before it stopped (or stands now).
  const reached = ended ? 0 : STEPS.indexOf(status as (typeof STEPS)[number]);

  return (
    <div className={`sb-rail${ended ? ' is-ended' : ''}`}>
      {STEPS.map((step, i) => {
        const done = i < reached || (ended && i === 0);
        const now = !ended && i === reached;
        return (
          <div className="sb-rail-step-wrap" key={step} style={{ display: 'contents' }}>
            {i > 0 && <span className={`sb-rail-link${i <= reached ? ' is-done' : ''}`} aria-hidden="true" />}
            <div className={`sb-rail-step${done ? ' is-done' : now ? ' is-now' : ''}`}>
              <span className="sb-rail-dot" aria-hidden="true">
                {done ? <Check className="icon" /> : <Dot className="icon" />}
              </span>
              <span className="sb-rail-label">{APPLICATION_STATUS_LABELS[step]}</span>
            </div>
          </div>
        );
      })}
      {ended && (
        <>
          <span className="sb-rail-link" aria-hidden="true" />
          <div className="sb-rail-step is-done">
            <span className="sb-rail-dot" aria-hidden="true">
              <X className="icon" />
            </span>
            <span className="sb-rail-label">{APPLICATION_STATUS_LABELS[status]}</span>
          </div>
        </>
      )}
    </div>
  );
}

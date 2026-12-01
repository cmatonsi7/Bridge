import type { ComponentType, ReactNode } from 'react';
import type { LucideProps } from 'lucide-react';

/**
 * An empty page should offer a way forward, not apologise.
 *
 * One mark, one line of explanation and (where there is something useful to do) one button.
 */
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: ComponentType<LucideProps>;
  title: string;
  children: ReactNode;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="sb-empty-state">
      <div className="sb-empty-mark" aria-hidden="true">
        <Icon className="icon" />
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
      {action && (
        <button type="button" className="sb-btn primary" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}

import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LEGAL_DOCS, type LegalBlock, type LegalKey } from '../../features/legal/legalDocs';

const OTHERS: { key: LegalKey; to: string }[] = [
  { key: 'privacy', to: '/privacy' },
  { key: 'terms', to: '/terms' },
  { key: 'refunds', to: '/refunds' },
  { key: 'safety', to: '/safety' },
];

const slug = (heading: string) => `s-${heading.split(' ')[0]!.replace(/\D/g, '')}`;

/** Email addresses and web addresses in the documents become links; the text itself is unchanged. */
function linkify(text: string): ReactNode {
  const parts = text.split(
    /(\b[\w.+-]+@[\w-]+\.[\w.]+\b|\b(?:sportbridge\.co\.za|inforegulator\.org\.za)\b)/,
  );
  return parts.map((p, i) => {
    if (/@/.test(p))
      return (
        <a key={i} href={`mailto:${p}`}>
          {p}
        </a>
      );
    if (p === 'inforegulator.org.za')
      return (
        <a key={i} href="https://inforegulator.org.za" target="_blank" rel="noreferrer">
          {p}
        </a>
      );
    return <Fragment key={i}>{p}</Fragment>;
  });
}

/** Groups consecutive list items and key/value lines so they render as one list. */
function render(blocks: readonly LegalBlock[]) {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]!;
    if (b.t === 'li' || b.t === 'kv') {
      const run: LegalBlock[] = [];
      while (i < blocks.length && blocks[i]!.t === b.t) run.push(blocks[i++]!);
      i--;
      out.push(
        b.t === 'li' ? (
          <ul key={i} className="lg-list">
            {run.map((r, j) => (
              <li key={j}>{linkify(r.x)}</li>
            ))}
          </ul>
        ) : (
          <dl key={i} className="lg-kv">
            {run.map((r, j) => (
              <div key={j}>
                <dt>{'k' in r ? r.k : ''}</dt>
                <dd>{linkify(r.x)}</dd>
              </div>
            ))}
          </dl>
        ),
      );
    } else if (b.t === 'h2')
      out.push(
        <h2 key={i} id={slug(b.x)}>
          {b.x}
        </h2>,
      );
    else if (b.t === 'h3') out.push(<h3 key={i}>{b.x}</h3>);
    else out.push(<p key={i}>{linkify(b.x)}</p>);
  }
  return out;
}

export function LegalDocument({ docKey }: { docKey: LegalKey }) {
  const doc = LEGAL_DOCS[docKey];
  const sections = doc.blocks.filter((b) => b.t === 'h2');
  return (
    <section className="lg-page">
      <header className="lg-head">
        <span className="eyebrow">LEGAL</span>
        <h1>{doc.title}</h1>
        <p className="lg-dates">
          Effective {doc.effective} · Last updated {doc.updated}
        </p>
      </header>
      <div className="lg-layout">
        <nav className="lg-toc" aria-label="On this page">
          <strong>On this page</strong>
          <ol>
            {sections.map((s) => (
              <li key={s.x}>
                <a href={`#${slug(s.x)}`}>{s.x.replace(/^\d+\.\s*/, '')}</a>
              </li>
            ))}
          </ol>
          <div className="lg-others">
            {OTHERS.filter((o) => o.key !== docKey).map((o) => (
              <Link key={o.key} to={o.to}>
                {LEGAL_DOCS[o.key].title} →
              </Link>
            ))}
            <Link to="/contact">Contact SportBridge →</Link>
          </div>
        </nav>
        <article className="lg-body">{render(doc.blocks)}</article>
      </div>
    </section>
  );
}

export const PrivacyPage = () => <LegalDocument docKey="privacy" />;
export const TermsPage = () => <LegalDocument docKey="terms" />;
export const RefundsPage = () => <LegalDocument docKey="refunds" />;
export const SafetyPage = () => <LegalDocument docKey="safety" />;

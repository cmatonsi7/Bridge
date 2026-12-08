import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail } from 'lucide-react';

/**
 * lucide-react has no TikTok glyph, so this is a small inline SVG sized and styled to match the
 * other footer icons (same "icon" class: 1em square, currentColor stroke-free fill).
 */
function TikTokIcon() {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
      aria-hidden="true"
    >
      <path d="M16.6 5.82c-.7-.77-1.1-1.76-1.1-2.82h-3.07v13.4c0 1.52-1.23 2.75-2.75 2.75a2.75 2.75 0 1 1 0-5.5c.26 0 .51.04.75.11V10.7a5.9 5.9 0 0 0-.75-.05A5.85 5.85 0 0 0 3.78 16.5a5.85 5.85 0 0 0 5.9 5.85 5.85 5.85 0 0 0 5.9-5.85V9.01a8.9 8.9 0 0 0 5.2 1.66V7.6a5.5 5.5 0 0 1-4.18-1.78Z" />
    </svg>
  );
}

/** SportBridge's own social accounts. Facebook has no URL yet (Bongi, 2026-12-08), so it stays unlinked. */
const SOCIAL_LINKS = {
  linkedin: 'https://za.linkedin.com/company/sportbridge-technologies-sa',
  instagram: 'https://www.instagram.com/sportbridge_techno/',
  tiktok: 'https://www.tiktok.com/@sportbridgeza',
};

/**
 * Public site footer (prototype .footer-v2). Every link points at a page that exists;
 * the safety and child-protection page is not written yet, so it is plain text rather than a dead link.
 */
const PLATFORM = [
  { to: '/opportunities', label: 'Opportunities' },
  { to: '/programmes', label: 'Holiday Programmes' },
  { to: '/features/athletes', label: 'Athlete Profiles' },
  { to: '/discover', label: 'Discover' },
];

const FOR_YOU = [
  { to: '/athletes', label: 'For Athletes' },
  { to: '/features/talent-discovery', label: 'For Parents & Guardians' },
  { to: '/coaches', label: 'For Coaches' },
  { to: '/clubs', label: 'For Clubs & Academies' },
  { to: '/features/organisations', label: 'For Schools & Universities' },
];

const COMPANY = [
  { to: '/about', label: 'About SportBridge' },
  { to: '/resources', label: 'Resources' },
  { to: '/contact', label: 'Contact' },
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms and Conditions' },
  { to: '/refunds', label: 'Refund Policy' },
];

/** Still to be written; shown as text so nothing links nowhere. */
const LEGAL_PENDING = ['Safety & Child Protection'];

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer-v2">
      <div className="footer-v2-inner">
        <div className="footer-columns">
          <div>
            <div className="footer-brand">
              <img
                alt=""
                className="footer-logo-img"
                src="/images/sportbridge-logo.webp"
                width="42"
                height="42"
              />
              SportBridge
            </div>
            <p>
              People. Opportunities. Sport.
              <br />
              Connecting athletes, parents, coaches, clubs and programme providers through one sports
              ecosystem.
            </p>
            <div className="footer-social">
              <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noreferrer" aria-label="SportBridge on LinkedIn">
                <Linkedin className="icon" />
              </a>
              <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" aria-label="SportBridge on Instagram">
                <Instagram className="icon" />
              </a>
              <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noreferrer" aria-label="SportBridge on TikTok">
                <TikTokIcon />
              </a>
              {/* Facebook page isn't live yet — left unlinked until there's a URL to point to. */}
              <span aria-hidden="true">
                <Facebook className="icon" />
              </span>
              <span aria-hidden="true">
                <Mail className="icon" />
              </span>
            </div>
          </div>
          <div>
            <h4>PLATFORM</h4>
            <p>
              {PLATFORM.map((l) => (
                <span key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                  <br />
                </span>
              ))}
            </p>
          </div>
          <div>
            <h4>FOR YOU</h4>
            <p>
              {FOR_YOU.map((l) => (
                <span key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                  <br />
                </span>
              ))}
            </p>
          </div>
          <div>
            <h4>COMPANY</h4>
            <p>
              {COMPANY.map((l) => (
                <span key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                  <br />
                </span>
              ))}
              {LEGAL_PENDING.map((label) => (
                <span key={label}>
                  {label}
                  <br />
                </span>
              ))}
            </p>
          </div>
        </div>
        <div className="footer-bottom-v2">
          <span>© {year} SportBridge. All rights reserved.</span>
          <span>Built around people, opportunities and sport.</span>
        </div>
      </div>
    </footer>
  );
}

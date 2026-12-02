import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail } from 'lucide-react';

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
              <span aria-hidden="true">
                <Linkedin className="icon" />
              </span>
              <span aria-hidden="true">
                <Instagram className="icon" />
              </span>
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

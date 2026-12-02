import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';

/** Wording from the client's "Contact Information" document. */
const AREAS: [string, string][] = [
  ['Account Support', 'Registration, login difficulties, account management and profile assistance.'],
  ['Athlete Support', 'Athlete profiles, sporting achievements and development opportunities.'],
  ['Parent and Guardian Support', 'Account management, parental authorisation and athlete information.'],
  ['Coach Support', 'Coach registration, profiles and professional verification enquiries.'],
  [
    'Organisation Support',
    'Organisation registration, subscriptions, event listings and platform functionality.',
  ],
  ['Events and Opportunities', 'Event listings, programme information and application-related enquiries.'],
  [
    'Billing and Subscriptions',
    'Subscription packages, payment enquiries, cancellations and refund requests.',
  ],
  ['Technical Support', 'Website functionality, technical difficulties and platform-related issues.'],
  [
    'Privacy and Data Protection',
    'Requests concerning personal information, privacy concerns and data protection.',
  ],
];

export default function ContactPage() {
  return (
    <section className="lg-page">
      <header className="lg-head">
        <span className="eyebrow">CONTACT</span>
        <h1>Connect with SportBridge</h1>
        <p className="lg-lead">
          SportBridge is committed to supporting athletes, parents and guardians, coaches, sporting
          organisations and individuals as they connect with sporting opportunities and participate in the
          sporting community. Whether you need assistance with your account, have a question about the
          platform or would like to discuss a potential partnership, please contact our team using the details
          below.
        </p>
      </header>
      <div className="lg-contact-cards">
        <a className="lg-contact-card" href="mailto:support@sportbridge.co.za">
          <Mail className="icon" aria-hidden="true" />
          <small>Email</small>
          <strong>support@sportbridge.co.za</strong>
        </a>
        <a className="lg-contact-card" href="tel:+27817070945">
          <Phone className="icon" aria-hidden="true" />
          <small>Telephone</small>
          <strong>081 707 0945</strong>
        </a>
        <div className="lg-contact-card">
          <MapPin className="icon" aria-hidden="true" />
          <small>Registered office</small>
          <strong>
            The Parks Luxury Apartments, Block 32, Unit 1C, Riversands Boulevard, Riversands, Johannesburg,
            Gauteng, 1684, South Africa
          </strong>
        </div>
      </div>
      <div className="lg-body lg-contact-body">
        <h2>Areas of assistance</h2>
        <div className="lg-areas">
          {AREAS.map(([k, v]) => (
            <div key={k}>
              <h3>{k}</h3>
              <p>{v}</p>
            </div>
          ))}
        </div>
        <h2>Privacy and data protection enquiries</h2>
        <p>
          For enquiries concerning the collection, processing, storage, access or deletion of personal
          information, please contact <a href="mailto:support@sportbridge.co.za">support@sportbridge.co.za</a>{' '}
          and include “Privacy Enquiry” in the subject line. Your enquiry will be directed to the appropriate
          person. See also the <Link to="/privacy">Privacy Policy</Link>.
        </p>
        <p>
          SportBridge’s Information Officer contact details will be added once the appointment and
          registration process has been completed.
        </p>
        <h2>Business and partnership enquiries</h2>
        <p>
          SportBridge welcomes opportunities to collaborate with sporting organisations, schools, federations,
          government institutions, businesses, sponsors and other stakeholders interested in supporting the
          development of the sporting ecosystem. Contact{' '}
          <a href="mailto:support@sportbridge.co.za">support@sportbridge.co.za</a> or 081 707 0945.
        </p>
        <h2>Company information</h2>
        <dl className="lg-kv">
          <div>
            <dt>Registered company name</dt>
            <dd>MAMOKOENA TECHNOLOGIES (PTY) LTD</dd>
          </div>
          <div>
            <dt>Trading name</dt>
            <dd>SportBridge</dd>
          </div>
          <div>
            <dt>Company registration number</dt>
            <dd>2026/554866/07</dd>
          </div>
          <div>
            <dt>Country of registration</dt>
            <dd>Republic of South Africa</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

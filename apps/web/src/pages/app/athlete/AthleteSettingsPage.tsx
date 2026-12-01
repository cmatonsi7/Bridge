import { useState } from 'react';
import { useAthleteContext } from '../../../features/athlete/useAthleteContext';
import { useAthleteProfile, usePrivateDetails } from '../../../features/athlete/athleteService';
import { ContactDetails } from '../../../features/account/ContactDetails';
import { AthleteProfileForm } from '../../../features/athlete/AthleteProfileForm';
import { PrivacyForm } from '../../../features/athlete/PrivacyForm';
import { BootScreen } from '../../../app/guards';
import { EmailPreferencesForm } from '../../../features/account/EmailPreferencesForm';

const TABS = ['Account', 'Privacy', 'Notifications', 'Membership', 'Connected Accounts'] as const;
type Tab = (typeof TABS)[number];

export default function AthleteSettingsPage() {
  const ctx = useAthleteContext();
  const profile = useAthleteProfile(ctx?.uid);
  const priv = usePrivateDetails(ctx?.uid);
  const [tab, setTab] = useState<Tab>('Account');

  if (!ctx) return null;
  if (profile.status === 'loading' || priv.status === 'loading')
    return <BootScreen label="Loading settings…" />;
  if (profile.status === 'error' || priv.status === 'error') {
    return (
      <div className="sb-card sb-empty" role="alert">
        We couldn’t load your settings. Check your connection and refresh.
      </div>
    );
  }

  return (
    <section className="sb-page active sb-dash" id="sb-page-settings">
      <div className="sb-page-head">
        <div>
          <div className="sb-kicker">ACCOUNT</div>
          <h1>Settings</h1>
          <p>Manage your account, privacy, notifications and membership preferences.</p>
        </div>
      </div>
      <div className="sb-settings">
        <aside className="sb-card sb-settings-nav" aria-label="Settings sections">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={tab === t ? 'active' : ''}
              aria-current={tab === t ? 'page' : undefined}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </aside>
        <div className="sb-card sb-form-card">
          {tab === 'Account' && (
            <>
              <h2 style={{ fontSize: 16.5, margin: '0 0 4px' }}>Account Settings</h2>
              <p style={{ fontSize: 11, color: 'var(--sb-muted)', margin: '0 0 18px' }}>
                Update your personal information.
              </p>
              <ContactDetails uid={ctx.uid} email={ctx.email} mobile={priv.data?.mobile ?? ''} />
              <AthleteProfileForm
                uid={ctx.uid}
                firstName={ctx.user.firstName}
                surname={ctx.user.surname}
                profile={profile.data}
              />
            </>
          )}
          {tab === 'Privacy' && (
            <PrivacyForm uid={ctx.uid} value={profile.data?.privacy} isMinor={ctx.user.isMinor} />
          )}
          {tab === 'Notifications' && <EmailPreferencesForm />}
          {tab !== 'Account' && tab !== 'Privacy' && tab !== 'Notifications' && (
            <div className="sb-empty">{tab} settings are coming in an upcoming release.</div>
          )}
        </div>
      </div>
    </section>
  );
}

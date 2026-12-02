import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users } from 'lucide-react';
import { athleteCompletion } from '@sportbridge/shared';
import { useAthleteContext } from '../../../features/athlete/useAthleteContext';
import { useAchievements, useAthleteProfile } from '../../../features/athlete/athleteService';
import { AchievementsManager } from '../../../features/athlete/AchievementsManager';
import { BootScreen } from '../../../app/guards';
import { EmptyState } from '../../../components/EmptyState';

export default function AthleteProgressPage() {
  const navigate = useNavigate();
  const ctx = useAthleteContext();
  const profile = useAthleteProfile(ctx?.uid);
  const achievements = useAchievements(ctx?.uid);
  const [adding, setAdding] = useState(false);

  if (!ctx) return null;
  if (profile.status === 'loading' || achievements.status === 'loading')
    return <BootScreen label="Loading your progress…" />;
  if (profile.status === 'error' || achievements.status === 'error') {
    return (
      <div className="sb-card sb-empty" role="alert">
        We couldn’t load your progress. Check your connection and refresh.
      </div>
    );
  }

  const { percent, items } = athleteCompletion(profile.data, achievements.data.length);
  const todo = items.filter((i) => !i.done);

  return (
    <section className="sb-page active sb-dash" id="sb-page-progress">
      <div className="sb-page-head">
        <div>
          <div className="sb-kicker">DEVELOPMENT</div>
          <h1>My Progress</h1>
          <p>Track profile completion, achievements and development milestones.</p>
        </div>
        {!adding && (
          <button className="sb-btn primary" type="button" onClick={() => setAdding(true)}>
            ＋ Add Achievement
          </button>
        )}
      </div>
      <div className="sb-card sb-progress-hero">
        <div
          className="sb-ring"
          role="img"
          aria-label={`Profile ${percent}% complete`}
          style={{
            background: `conic-gradient(var(--sb-gold) 0 ${percent}%, rgba(255,255,255,0.22) ${percent}% 100%)`,
          }}
        >
          <span>{percent}%</span>
        </div>
        <div className="sb-progress-hero-body">
          <h2>{percent === 100 ? 'Your profile is complete' : 'Make your profile stand out'}</h2>
          <p>
            {percent === 100
              ? 'Coaches and clubs can see everything about you. Keep adding achievements as they happen.'
              : `${todo.length} ${todo.length === 1 ? 'step' : 'steps'} left. A complete profile is what coaches and clubs look at first.`}
          </p>
          {percent < 100 && (
            <button type="button" className="sb-btn primary" onClick={() => navigate('/app/profile')}>
              Complete your profile
            </button>
          )}
        </div>
      </div>
      <div className="sb-grid-2">
        <div className="sb-card sb-progress-card">
          <div className="sb-section-title" style={{ margin: '0 0 14px' }}>
            <h2>Profile checklist</h2>
            <span className="sb-tag">{percent}%</span>
          </div>
          <div className="sb-checks">
            {items.map((i) => (
              <div className={i.done ? 'sb-check is-done' : 'sb-check is-todo'} key={i.key}>
                <i aria-hidden="true">{i.done ? '✓' : '!'}</i>
                <span>
                  {i.label}
                  <span className="sr-only">{i.done ? ' (done)' : ' (to do)'}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="sb-card sb-progress-card">
          <div className="sb-section-title" style={{ margin: '0 0 6px' }}>
            <h2>Development focus</h2>
          </div>
          <EmptyState icon={Users} title="Set with your coach">
            Development focus areas, such as technical skills, fitness and leadership, are set with your
            coach. They will appear here once you are connected to a coach on SportBridge.
          </EmptyState>
        </div>
      </div>
      <div className="sb-section-title">
        <h2>Achievements</h2>
      </div>
      <AchievementsManager uid={ctx.uid} items={achievements.data} adding={adding} setAdding={setAdding} />
    </section>
  );
}

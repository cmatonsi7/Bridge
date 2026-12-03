import { describe, expect, it } from 'vitest';
import { judgeDoc } from './cleanupData.js';

const DEMO = 'P7Uo2eGtUxOD2vY6eYtpm1Aqxh63';
const KEEP = 'yIovfOT8aHOK4wG3oMDsJBhLHm93';
const GONE = 'UXA91o6FQWXexn0LENhsH7xLzES2';

const judge = (collection: string, id: string, over: Partial<Parameters<typeof judgeDoc>[0]> = {}) =>
  judgeDoc({
    collection,
    id,
    protectedUids: new Set([DEMO, KEEP]),
    keepUids: new Set([KEEP]),
    keepListed: false,
    keepAuditLogs: false,
    ...over,
  }).keep;

describe('cleanup verdicts', () => {
  it('keeps everything the seed wrote', () => {
    expect(judge('organisations', 'demoOrgWesternCapeGolf')).toBe(true);
    expect(judge('events', 'demoEvtGolfDayCT')).toBe(true);
    expect(judge('users', DEMO)).toBe(true);
  });

  it('keeps documents keyed by a demo or kept account, including compound ids', () => {
    expect(judge('applications', `demoGolfTalentIdDay_${DEMO}`)).toBe(true);
    expect(judge('users', KEEP)).toBe(true);
    expect(judge('emailThrottle', `${KEEP}__messages`)).toBe(true);
  });

  it('removes hand-made data and anything keyed by an account that is going', () => {
    expect(judge('listings', 'EtOAPR7yAeJSj2Cg3BBk')).toBe(false);
    expect(judge('organisations', '6W9J7M9slwZQBK6VAs6c')).toBe(false);
    expect(judge('users', GONE)).toBe(false);
    expect(judge('connections', `${GONE}_someoneElse`)).toBe(false);
  });

  it('clears the test-era audit log unless asked to keep it', () => {
    expect(judge('auditLogs', '0IShzpZuWqqPcViJdtMf')).toBe(false);
    // Even one keyed by a kept account: the log is about actions, not ownership.
    expect(judge('auditLogs', KEEP)).toBe(false);
    expect(judge('auditLogs', '0IShzpZuWqqPcViJdtMf', { keepAuditLogs: true })).toBe(true);
  });

  it('unlists a kept account from the public directory, but keeps its account', () => {
    expect(judge('directoryProfiles', KEEP)).toBe(false);
    expect(judge('directoryProfiles', KEEP, { keepListed: true })).toBe(true);
    expect(judge('users', KEEP)).toBe(true);
  });
});

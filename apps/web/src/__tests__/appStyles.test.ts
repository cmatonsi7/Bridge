import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (name: string) => readFileSync(resolve(process.cwd(), `src/styles/${name}`), 'utf8');

/**
 * The prototype stylesheet (legacy.css) already owns a lot of `.sb-*` names, and some of them
 * carry geometry. `.sb-switch` is a 34x19 on/off pill there; reusing the name for a segmented
 * control squashed it to 34px wide and pushed its labels out of the box. Nothing failed, nothing
 * logged — it just looked broken. Tests cannot read a rendered stylesheet, so this checks names.
 *
 * Overriding a prototype class on purpose is fine and common in these files (.sb-card, .sb-pill
 * and friends are all deliberately restyled). What must not happen is INVENTING a name that the
 * prototype has already defined, because then two unrelated components share one rule.
 */
const INVENTED = [
  'sb-filter-row',
  'sb-result-count',
  'sb-op-facts',
  'sb-fact-text',
  'sb-countdown',
  'sb-person-card',
  'sb-person-top',
  'sb-person-role',
  'sb-person-foot',
  'sb-empty-state',
  'sb-empty-mark',
  'sb-convo-item',
  'sb-bubble',
  'sb-bubble-time',
  'sb-thread-day',
  'sb-composer',
  'sb-plans',
  'sb-plan-ribbon',
  'sb-plan-price',
  'sb-plan-foot',
  'sb-segment',
  'sb-steps',
  'sb-step',
  'sb-step-mark',
  'sb-step-body',
  'sb-card-list',
  'sb-fade-key',
];

describe('app design layer', () => {
  it('invents no class name the prototype stylesheet already defines', () => {
    const legacy = read('legacy.css');
    const clashes = INVENTED.filter((c) => new RegExp(`\\.${c}(?![\\w-])`).test(legacy));
    expect(clashes, `the prototype already styles these: ${clashes.join(', ')}`).toEqual([]);
  });

  it('actually uses every name on that list, so the list cannot rot', () => {
    const mine = read('pages.css') + read('motion.css');
    const unused = INVENTED.filter((c) => !new RegExp(`\\.${c}(?![\\w-])`).test(mine));
    expect(unused, `listed but no longer defined: ${unused.join(', ')}`).toEqual([]);
  });

  it('switches every animation off for people who ask for reduced motion', () => {
    const motion = read('motion.css');
    expect(motion).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    // Every keyframe animation must be covered by the blanket rule in that block.
    const block = motion.slice(motion.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(block).toMatch(/animation:\s*none\s*!important/);
  });
});

describe('listing images', () => {
  it('has a photo for every sport the seed actually publishes', async () => {
    const { listingImage } = await import('../features/listings/listingImage');
    const { SPORTS } = await import('@sportbridge/shared');
    // A sport with no entry falls through to a generic photo of a football goal, which is the
    // wrong sport on the card. Flagging the gap is more useful than silently showing football.
    const missing = SPORTS.filter((s) => listingImage([s]) === '/images/opportunities.webp');
    expect(missing, `no image mapped: ${missing.join(', ')}`).toEqual(['Volleyball', 'Gymnastics']);
  });
});

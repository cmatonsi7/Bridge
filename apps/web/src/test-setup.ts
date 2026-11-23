import { afterEach, expect } from 'vitest';
import { cleanup, configure } from '@testing-library/react';
import axeCore from 'axe-core';
import { toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

/**
 * jsdom does not lay out or paint anything, so axe cannot read a computed colour and the
 * colour-contrast rule can only ever answer "incomplete" — it never catches a real violation here.
 * It is also by far the most expensive rule in the set, and axe-core is a singleton: when one run
 * overruns the test timeout, the run is still in flight when the next test calls axe, and that test
 * fails with "Axe is already running" even though nothing is wrong with the page. Switching the rule
 * off removes most of the cost and the cascade with it. Contrast is checked in a real browser
 * instead, where the answer means something.
 */
axeCore.configure({ rules: [{ id: 'color-contrast', enabled: false }] });

// With `globals: false`, Testing Library can't register its own cleanup, so renders from one
// test would leak into the next. Unmount everything after each test.
afterEach(() => cleanup());

// Sections of the Admin dashboard are lazy-loaded. The first test to open one compiles it from a
// cold cache, which can take longer than Testing Library's default 1 second wait and fail a test
// that is perfectly correct. Waiting up to 5 seconds costs nothing when the content appears sooner.
configure({ asyncUtilTimeout: 5000 });

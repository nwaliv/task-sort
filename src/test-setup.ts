import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// Fills in browser features that jsdom lacks, for the tests that use a screen.
if (typeof window !== 'undefined') {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    window.scrollTo = vi.fn();
  });
  afterEach(cleanup);
}

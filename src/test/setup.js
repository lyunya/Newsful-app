import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

window.scrollTo = vi.fn(); // jsdom has no scrolling

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

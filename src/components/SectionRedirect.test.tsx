import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import SectionRedirect from './SectionRedirect';

const router = vi.hoisted(() => {
  // next/image reads its settings from process, which a test browser lacks.
  Object.assign(globalThis, { process: { env: {} } });
  return { push: vi.fn(), replace: vi.fn() };
});
vi.mock('next/navigation', () => ({ useRouter: () => router }));

it('leaves no history entry that Back would return to', () => {
  render(<SectionRedirect anchor='faq' label='FAQ' />);
  expect(router.replace).toHaveBeenCalledExactlyOnceWith('/#faq');
  expect(router.push).not.toHaveBeenCalled();
});

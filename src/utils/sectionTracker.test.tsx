import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SectionTracker } from './sectionTracker';

const sendEvent = vi.fn();

// Enough frames for the browser to report which section is in view
const nextFrames = () =>
  act(async () => {
    for (let i = 0; i < 3; i++) {
      await new Promise(requestAnimationFrame);
    }
  });

const renderSection = async (height: string) => {
  render(
    <>
      <SectionTracker sectionId='hero' sectionName='Hero'>
        <div style={{ height }} />
      </SectionTracker>
      <div style={{ height: '100vh' }} />
    </>,
  );
  await nextFrames();
};

describe('SectionTracker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    window.va = sendEvent;
  });

  afterEach(() => {
    vi.useRealTimers();
    sendEvent.mockReset();
    window.va = undefined;
    window.scrollTo(0, 0);
  });

  // On a phone the About section is over two screens tall
  it.each(['30vh', '100vh', '300vh'])(
    'records a %s tall section that stays in view for two seconds',
    async (height) => {
      await renderSection(height);
      vi.advanceTimersByTime(2000);

      expect(sendEvent).toHaveBeenCalledOnce();
      expect(sendEvent).toHaveBeenCalledWith(
        'event',
        expect.objectContaining({ name: 'section_view' }),
      );
    },
  );

  it('ignores a section that is scrolled past sooner', async () => {
    await renderSection('100vh');
    vi.advanceTimersByTime(1500);
    window.scrollTo(0, window.innerHeight);
    await nextFrames();
    vi.advanceTimersByTime(5000);

    expect(sendEvent).not.toHaveBeenCalled();
  });
});

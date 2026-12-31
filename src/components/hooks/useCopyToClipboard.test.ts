import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCopyToClipboard } from './useCopyToClipboard';

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('useCopyToClipboard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('does not report a copy that the browser refused', async () => {
    vi.spyOn(console, 'error').mockReturnValue();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
      new Error('denied'),
    );
    const { result } = renderHook(() => useCopyToClipboard());

    await act(() => result.current.copyToClipboard('#192170'));

    expect(result.current.isCopied).toBe(false);
  });

  it('reports a second copy for the full time', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    const { result } = renderHook(() => useCopyToClipboard(1000));

    await act(() => result.current.copyToClipboard('#192170'));
    wait(800);
    await act(() => result.current.copyToClipboard('#192170'));
    wait(800);
    expect(result.current.isCopied).toBe(true);

    wait(200);
    expect(result.current.isCopied).toBe(false);
  });

  // Safari refuses a write that only starts once the text has loaded
  it('starts the write before the text has loaded', async () => {
    const write = vi.spyOn(navigator.clipboard, 'write').mockResolvedValue();
    const { result } = renderHook(() => useCopyToClipboard());
    const text = Promise.withResolvers<string>();

    const copying = result.current.copyToClipboard(text.promise);
    expect(write).toHaveBeenCalledOnce();

    text.resolve('<svg />');
    await act(() => copying);
    const [[item]] = write.mock.calls[0];
    const copied = await item.getType('text/plain');
    expect(await copied.text()).toBe('<svg />');
    expect(result.current.isCopied).toBe(true);
  });

  it('copies loaded text in a browser that can only write plain text', async () => {
    vi.stubGlobal('ClipboardItem', undefined);
    const writeText = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue();
    const { result } = renderHook(() => useCopyToClipboard());

    await act(() => result.current.copyToClipboard(Promise.resolve('<svg />')));

    expect(writeText).toHaveBeenCalledWith('<svg />');
    expect(result.current.isCopied).toBe(true);
  });

  it('handles a failed download after the browser refused the write', async () => {
    vi.useRealTimers();
    vi.spyOn(console, 'error').mockReturnValue();
    vi.spyOn(navigator.clipboard, 'write').mockRejectedValue(
      new Error('denied'),
    );
    const onUnhandled = vi.fn((event: Event) => event.preventDefault());
    window.addEventListener('unhandledrejection', onUnhandled);
    const { result } = renderHook(() => useCopyToClipboard());
    const text = Promise.withResolvers<string>();

    await act(() => result.current.copyToClipboard(text.promise));
    text.reject(new Error('404'));
    await new Promise((resolve) => setTimeout(resolve, 50));
    window.removeEventListener('unhandledrejection', onUnhandled);

    expect(onUnhandled).not.toHaveBeenCalled();
  });

  it('starts no countdown once its component is gone', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    const { result, unmount } = renderHook(() => useCopyToClipboard());

    const copying = result.current.copyToClipboard('#192170');
    unmount();
    await copying;

    expect(vi.getTimerCount()).toBe(0);
  });
});

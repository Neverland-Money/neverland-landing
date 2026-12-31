import { useEffect, useState } from 'react';

/** Copies text, and reports it as copied for `copiedDuration` milliseconds. */
export function useCopyToClipboard(copiedDuration = 1000) {
  // Counted, so that copying again restarts the countdown
  const [copies, setCopies] = useState(0);

  useEffect(() => {
    if (copies === 0) return;
    const timeout = setTimeout(() => setCopies(0), copiedDuration);
    return () => clearTimeout(timeout);
  }, [copies, copiedDuration]);

  const copyToClipboard = async (value: string | Promise<string>) => {
    try {
      if (typeof value === 'string') {
        await navigator.clipboard.writeText(value);
      } else if (typeof ClipboardItem === 'undefined') {
        // Firefox before 127
        const text = await value;
        await navigator.clipboard.writeText(text);
      } else {
        // Safari only allows a write that starts during the click, so the
        // clipboard is given the promise instead of waiting for it here
        const text = value.then(
          (loaded) => new Blob([loaded], { type: 'text/plain' }),
        );
        text.catch(() => {
          // A refused write leaves nobody waiting for the text
        });
        await navigator.clipboard.write([
          new ClipboardItem({ 'text/plain': text }),
        ]);
      }
    } catch (error) {
      console.error('Failed to copy:', error);
      return;
    }

    setCopies((count) => count + 1);
  };

  return { isCopied: copies > 0, copyToClipboard };
}

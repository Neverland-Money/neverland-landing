import { useCallback, useEffect, useRef, useState } from 'react';

type TooltipTrigger = 'hover' | 'click' | 'focus';

interface UseVisibilityParams {
  trigger: TooltipTrigger[];
  delay?: number;
  hideDelay?: number;
  disabled?: boolean;
}

export function useVisibility({
  trigger,
  delay = 0,
  hideDelay = 0,
  disabled = false,
}: UseVisibilityParams) {
  const [isVisible, setIsVisible] = useState(false);
  const timeout = useRef<NodeJS.Timeout | undefined>(undefined);
  // The pointer and the keyboard each hold the tooltip open on their own
  const heldBy = useRef(new Set<TooltipTrigger>());

  const setVisibleAfter = (visible: boolean, wait: number) => {
    clearTimeout(timeout.current);
    if (wait > 0) {
      timeout.current = setTimeout(() => setIsVisible(visible), wait);
    } else {
      setIsVisible(visible);
    }
  };

  const hold = (by: TooltipTrigger) => {
    if (disabled || !trigger.includes(by)) return;
    heldBy.current.add(by);
    setVisibleAfter(true, delay);
  };

  const release = (by: TooltipTrigger) => {
    heldBy.current.delete(by);
    if (heldBy.current.size === 0) setVisibleAfter(false, hideDelay);
  };

  const dismiss = useCallback(() => {
    clearTimeout(timeout.current);
    heldBy.current.clear();
    setIsVisible(false);
  }, []);

  const toggle = () => {
    if (isVisible) dismiss();
    else hold('click');
  };

  // On the document, because the keyboard can be elsewhere while the pointer
  // holds the tooltip open
  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isVisible, dismiss]);

  useEffect(() => () => clearTimeout(timeout.current), []);

  return {
    isVisible,
    handlers: {
      onMouseEnter: () => hold('hover'),
      onMouseLeave: () => release('hover'),
      onFocus: () => hold('focus'),
      onBlur: () => release('focus'),
      onClick: () => {
        if (trigger.includes('click')) toggle();
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        if (
          trigger.includes('click') &&
          (event.key === 'Enter' || event.key === ' ')
        ) {
          event.preventDefault();
          toggle();
        }
      },
    },
  };
}

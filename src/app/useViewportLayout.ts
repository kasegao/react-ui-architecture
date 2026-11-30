import { useSyncExternalStore } from 'react';

export type ViewportLayout = 'desktop' | 'mobile';

// Switch at the same width as the design system's `desktop` breakpoint
const desktopQuery = '(min-width: 48em)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** Chooses the layout by viewport width, not by device type. */
export function useViewportLayout(): ViewportLayout {
  return useSyncExternalStore(subscribe, () =>
    window.matchMedia(desktopQuery).matches ? 'desktop' : 'mobile',
  );
}

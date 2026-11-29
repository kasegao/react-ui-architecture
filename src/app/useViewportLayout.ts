import { useSyncExternalStore } from 'react';

export type ViewportLayout = 'desktop' | 'mobile';

// デザインシステムのブレークポイント `desktop` と同じ幅で切り替える
const desktopQuery = '(min-width: 48em)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** 画面構成を、端末の種類ではなくViewportの幅で決める。 */
export function useViewportLayout(): ViewportLayout {
  return useSyncExternalStore(subscribe, () =>
    window.matchMedia(desktopQuery).matches ? 'desktop' : 'mobile',
  );
}

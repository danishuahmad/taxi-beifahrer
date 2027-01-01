import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useConsent } from '../hooks/useConsent';

const MEASUREMENT_ID = 'G-STDPNETF3D';
const SCRIPT_SRC = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

// Sets up gtag and adds the script, once.
function setup(win: AnalyticsWindow) {
  if (!win.gtag) {
    win.dataLayer = win.dataLayer ?? [];
    win.gtag = function gtag() {
      // gtag.js expects the arguments object, not an array.
      // eslint-disable-next-line prefer-rest-params
      win.dataLayer?.push(arguments);
    };
    win.gtag('js', new Date());
    win.gtag('config', MEASUREMENT_ID, { send_page_view: false });
  }
  if (!win.document.querySelector(`script[src="${SCRIPT_SRC}"]`)) {
    const script = win.document.createElement('script');
    script.async = true;
    script.src = SCRIPT_SRC;
    win.document.head.appendChild(script);
  }
}

// Loads Google Analytics on web after the visitor accepted, and sends one
// page view per screen. Renders nothing.
export function Analytics() {
  const { consent } = useConsent();
  const pathname = usePathname();
  const accepted = Platform.OS === 'web' && consent === 'accepted';

  useEffect(() => {
    if (!accepted) return;
    try {
      const win = window as AnalyticsWindow;
      setup(win);
      win.gtag?.('event', 'page_view', { page_path: pathname });
    } catch {
      // Analytics must never break the app.
    }
  }, [accepted, pathname]);

  return null;
}

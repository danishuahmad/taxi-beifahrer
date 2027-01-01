import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

export type Consent = 'accepted' | 'declined';

const STORAGE_KEY = 'cookie-consent';

type Listener = (value: Consent) => void;

// Lets every useConsent user see a choice made elsewhere in the same session.
const listeners = new Set<Listener>();

function parse(value: string | null): Consent | null {
  return value === 'accepted' || value === 'declined' ? value : null;
}

// Reads and writes the cookie choice. Storage exists on web only. If storage
// throws, the choice lasts for the session only.
export function useConsent() {
  const isWeb = Platform.OS === 'web';
  const [consent, setConsent] = useState<Consent | null>(null);
  const [loading, setLoading] = useState(isWeb);

  useEffect(() => {
    if (!isWeb) return;
    let active = true;
    // Read after mount, so the first render matches the static web build.
    queueMicrotask(() => {
      if (!active) return;
      try {
        setConsent(parse(window.localStorage.getItem(STORAGE_KEY)));
      } catch {
        setConsent(null);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [isWeb]);

  useEffect(() => {
    listeners.add(setConsent);
    return () => {
      listeners.delete(setConsent);
    };
  }, []);

  const choose = useCallback(
    (value: Consent) => {
      setConsent(value);
      listeners.forEach((listener) => listener(value));
      if (!isWeb) return;
      try {
        window.localStorage.setItem(STORAGE_KEY, value);
      } catch {
        // Storage is blocked. The choice stays in memory for this session.
      }
    },
    [isWeb],
  );

  return { consent, setConsent: choose, loading };
}

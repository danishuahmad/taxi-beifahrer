import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Platform, Text } from 'react-native';

import RootLayout from '../app/_layout';
import Privacy from '../app/privacy';
import { Analytics } from '../components/Analytics';

jest.mock('../global.css', () => ({}));
jest.mock('expo-font', () => ({ useFonts: jest.fn(() => [true, null]) }));

const ID = 'G-STDPNETF3D';
const SRC = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
const KEY = 'cookie-consent';

type W = Window & { dataLayer?: unknown; gtag?: unknown };
const w = window as W;

// The jest-expo environment has no DOM, so document is a small fake that
// supports what the component uses: querySelector, createElement, head.
type FakeScript = {
  src: string;
  async: boolean;
  dispatchEvent: (e: Event) => void;
};
let added: FakeScript[];
let store: Record<string, string>;
const originalDocument = Object.getOwnPropertyDescriptor(
  globalThis,
  'document',
);

function installDocument() {
  added = [];
  const doc = {
    head: {
      appendChild: (node: FakeScript) => {
        added.push(node);
        return node;
      },
    },
    createElement: () => ({ src: '', async: false, dispatchEvent: () => {} }),
    querySelector: (sel: string) => {
      const m = /^script\[src="(.*)"\]$/.exec(sel);
      return m ? (added.find((n) => n.src === m[1]) ?? null) : null;
    },
  };
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: doc,
  });
}

const originalOS = Platform.OS;
const originalStorage = Object.getOwnPropertyDescriptor(window, 'localStorage');

function setOS(os: string) {
  Object.defineProperty(Platform, 'OS', { configurable: true, value: os });
}

const routes = {
  _layout: RootLayout,
  index: () => <Text>Home page</Text>,
  privacy: Privacy,
  results: () => <Text>Results page</Text>,
  '+not-found': () => <Text>Not found page</Text>,
};

async function flush() {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(0);
  });
}

async function open(url = '/', stored?: string) {
  if (stored) store[KEY] = stored;
  await renderRouter(routes, { initialUrl: url });
  await flush();
}

async function go(url: string) {
  await act(async () => {
    router.push(url as never);
  });
  await flush();
}

function scripts() {
  return added.filter((n) => n.src === SRC);
}

function reset() {
  delete w.dataLayer;
  delete w.gtag;
  installDocument();
}

// Entries pushed to dataLayer are arguments objects.
function calls(): unknown[][] {
  return ((w.dataLayer as unknown[] | undefined) ?? []).map((e) =>
    Array.from(e as ArrayLike<unknown>),
  );
}

function pageViews() {
  return calls().filter((c) => c[0] === 'event' && c[1] === 'page_view');
}

function paths() {
  return pageViews().map((c) => (c[2] as { page_path: string }).page_path);
}

beforeEach(() => {
  store = {};
  setOS('web');
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => (k in store ? store[k] : null),
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
    },
  });
  reset();
});

afterEach(() => {
  setOS(originalOS);
  jest.restoreAllMocks();
  if (originalDocument) {
    Object.defineProperty(globalThis, 'document', originalDocument);
  } else {
    delete (globalThis as unknown as Record<string, unknown>).document;
  }
  if (originalStorage) {
    Object.defineProperty(window, 'localStorage', originalStorage);
  } else {
    delete (window as unknown as Record<string, unknown>).localStorage;
  }
});

describe('Analytics (#37)', () => {
  test('AC1: adds the GA script exactly once after acceptance, across route changes', async () => {
    await open('/', 'accepted');
    expect(scripts()).toHaveLength(1);
    await go('/privacy');
    await go('/results');
    expect(screen.getByText('Results page')).toBeTruthy();
    expect(scripts()).toHaveLength(1);
    expect(added).toHaveLength(1);
  });

  test('AC2: declined adds no script and pushes nothing', async () => {
    await open('/', 'declined');
    expect(scripts()).toHaveLength(0);
    expect(calls()).toHaveLength(0);
  });

  test('AC2: no choice yet adds no script and pushes nothing', async () => {
    await open('/');
    expect(screen.getByRole('button', { name: 'Accept' })).toBeTruthy();
    expect(scripts()).toHaveLength(0);
    expect(calls()).toHaveLength(0);
  });

  test('AC2: while consent is loading nothing is added or pushed', async () => {
    store[KEY] = 'accepted';
    await renderRouter(routes, { initialUrl: '/' });
    // No flush yet: the stored choice has not been read.
    expect(scripts()).toHaveLength(0);
    expect(calls()).toHaveLength(0);
    await flush();
  });

  test('AC3: pressing Accept adds the script in the same session', async () => {
    await open('/');
    expect(scripts()).toHaveLength(0);
    await fireEvent.press(screen.getByRole('button', { name: 'Accept' }));
    await flush();
    expect(scripts()).toHaveLength(1);
    expect(store[KEY]).toBe('accepted');
  });

  test('AC3: pressing Decline adds nothing', async () => {
    await open('/');
    await fireEvent.press(screen.getByRole('button', { name: 'Decline' }));
    await flush();
    expect(scripts()).toHaveLength(0);
    expect(calls()).toHaveLength(0);
  });

  test('AC4: initial load sends exactly one page_view with the current pathname', async () => {
    await open('/privacy', 'accepted');
    expect(pageViews()).toEqual([
      ['event', 'page_view', { page_path: '/privacy' }],
    ]);
  });

  test('AC4: accepting in the banner sends exactly one page_view', async () => {
    await open('/privacy');
    await fireEvent.press(screen.getByRole('button', { name: 'Accept' }));
    await flush();
    expect(paths()).toEqual(['/privacy']);
  });

  test('AC5: each route change sends exactly one page_view with the new pathname', async () => {
    await open('/', 'accepted');
    await go('/privacy');
    expect(paths()).toEqual(['/', '/privacy']);
    await go('/results');
    expect(paths()).toEqual(['/', '/privacy', '/results']);
  });

  test('AC6: config is called with the ID and send_page_view false', async () => {
    await open('/', 'accepted');
    const configs = calls().filter((c) => c[0] === 'config');
    expect(configs).toEqual([['config', ID, { send_page_view: false }]]);
  });

  test('AC7: on native there is no script, no event and no throw', async () => {
    setOS('ios');
    await open('/', 'accepted');
    expect(screen.getByText('Home page')).toBeTruthy();
    expect(scripts()).toHaveLength(0);
    expect(w.dataLayer).toBeUndefined();
    expect(w.gtag).toBeUndefined();
  });

  test('AC8: missing dataLayer and gtag does not throw and the screen renders', async () => {
    expect(w.dataLayer).toBeUndefined();
    expect(w.gtag).toBeUndefined();
    await open('/', 'accepted');
    expect(screen.getByText('Home page')).toBeTruthy();
  });

  test('AC8: a throwing script insertion does not break rendering', async () => {
    jest.spyOn(document.head, 'appendChild').mockImplementation(() => {
      throw new Error('blocked');
    });
    await open('/', 'accepted');
    expect(screen.getByText('Home page')).toBeTruthy();
  });

  test('AC8: a script that fails to load does not break rendering', async () => {
    await open('/', 'accepted');
    await act(async () => {
      scripts()[0].dispatchEvent({ type: 'error' } as Event);
    });
    await go('/privacy');
    expect(screen.getByText('Analytics')).toBeTruthy();
  });

  test('AC8: a gtag that throws does not break rendering', async () => {
    w.gtag = () => {
      throw new Error('broken');
    };
    await open('/', 'accepted');
    expect(screen.getByText('Home page')).toBeTruthy();
  });

  test.each(['/', '/results', '/privacy', '/does-not-exist'])(
    'AC9: the root layout mounts Analytics on %s',
    async (url) => {
      await open(url, 'accepted');
      expect(scripts()).toHaveLength(1);
      expect(paths()).toEqual([url]);
    },
  );

  test('AC9: Analytics renders nothing', async () => {
    await renderRouter({ index: () => null }, { initialUrl: '/' });
    await flush();
    const empty = JSON.stringify(screen.toJSON());
    await screen.unmount();
    await renderRouter({ index: Analytics }, { initialUrl: '/' });
    await flush();
    expect(JSON.stringify(screen.toJSON())).toBe(empty);
  });
});

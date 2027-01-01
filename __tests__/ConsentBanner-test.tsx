import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Platform, Text } from 'react-native';

import Privacy from '../app/privacy';
import { ConsentBanner } from '../components/ConsentBanner';
import { useConsent } from '../hooks/useConsent';

const KEY = 'cookie-consent';
const TEXT = /cookie choice/i;

let store: Record<string, string>;
let getItem: jest.Mock;
let setItem: jest.Mock;
const originalOS = Platform.OS;
const originalStorage = Object.getOwnPropertyDescriptor(window, 'localStorage');

function installStorage() {
  store = {};
  getItem = jest.fn((k: string) => (k in store ? store[k] : null));
  setItem = jest.fn((k: string, v: string) => {
    store[k] = v;
  });
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: { getItem, setItem },
  });
}

function setOS(os: string) {
  Object.defineProperty(Platform, 'OS', { configurable: true, value: os });
}

async function flush() {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(0);
  });
}

async function show() {
  await renderRouter(
    { index: ConsentBanner, privacy: Privacy },
    { initialUrl: '/' },
  );
  await flush();
}

beforeEach(() => {
  installStorage();
  setOS('web');
});

afterEach(() => {
  setOS(originalOS);
  if (originalStorage) {
    Object.defineProperty(window, 'localStorage', originalStorage);
  } else {
    delete (window as unknown as Record<string, unknown>).localStorage;
  }
});

describe('ConsentBanner', () => {
  test('AC1: with no stored choice on web, shows text, policy link, Accept and Decline', async () => {
    await show();
    expect(screen.getByText(TEXT)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Accept' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Decline' })).toBeTruthy();
  });

  test('AC2: Accept hides the banner and stores "accepted"', async () => {
    await show();
    await fireEvent.press(screen.getByRole('button', { name: 'Accept' }));
    expect(screen.queryByText(TEXT)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
    expect(setItem).toHaveBeenCalledWith(KEY, 'accepted');
  });

  test('AC3: Decline hides the banner and stores "declined"', async () => {
    await show();
    await fireEvent.press(screen.getByRole('button', { name: 'Decline' }));
    expect(screen.queryByText(TEXT)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Decline' })).toBeNull();
    expect(setItem).toHaveBeenCalledWith(KEY, 'declined');
  });

  test.each(['accepted', 'declined'])(
    'AC4: a stored "%s" keeps the banner hidden',
    async (value) => {
      store[KEY] = value;
      await show();
      expect(screen.queryByText(TEXT)).toBeNull();
      expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
    },
  );

  test('AC5: an unrecognised stored value shows the banner', async () => {
    store[KEY] = 'maybe';
    await show();
    expect(screen.getByRole('button', { name: 'Accept' })).toBeTruthy();
  });

  test('AC6: if reading storage throws, the banner renders and hides after a choice', async () => {
    getItem.mockImplementation(() => {
      throw new Error('blocked');
    });
    await show();
    expect(screen.getByRole('button', { name: 'Accept' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Accept' }));
    expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
  });

  test('AC6: if writing storage throws, a choice does not crash and hides the banner', async () => {
    setItem.mockImplementation(() => {
      throw new Error('quota');
    });
    await show();
    await fireEvent.press(screen.getByRole('button', { name: 'Decline' }));
    expect(screen.queryByRole('button', { name: 'Decline' })).toBeNull();
    expect(screen.queryByText(TEXT)).toBeNull();
  });

  test('AC7: the banner is not shown before the stored choice has loaded', async () => {
    // Hold the first render: nothing has been read yet, so no banner.
    await renderRouter(
      { index: ConsentBanner, privacy: Privacy },
      { initialUrl: '/' },
    );
    expect(getItem).toHaveBeenCalledTimes(0);
    expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
    expect(screen.queryByText(TEXT)).toBeNull();
    await flush();
    expect(screen.getByRole('button', { name: 'Accept' })).toBeTruthy();
  });

  test('AC8: the Privacy policy link goes to /privacy', async () => {
    await show();
    // Platform.OS is faked as web, so Link expects a DOM-like click event.
    await fireEvent.press(
      screen.getByRole('link', { name: 'Privacy policy' }),
      { preventDefault: () => {}, button: 0 },
    );
    expect(
      await screen.findByRole('header', { name: 'No account, no tracking' }),
    ).toBeTruthy();
    expect(screen).toHavePathname('/privacy');
  });

  test('AC14: on iOS the banner does not render and nothing is read or stored', async () => {
    setOS('ios');
    await show();
    expect(screen.queryByText(TEXT)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Decline' })).toBeNull();
    expect(setItem).not.toHaveBeenCalled();
    expect(getItem).not.toHaveBeenCalled();
  });

  test('AC14: on Android the banner does not render', async () => {
    setOS('android');
    await show();
    expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
  });
});

describe('useConsent', () => {
  const renders: { loading: boolean; consent: string | null }[] = [];

  function Probe() {
    const { consent, setConsent, loading } = useConsent();
    renders.push({ loading, consent });
    return (
      <>
        <Text>{`consent:${consent ?? 'none'}`}</Text>
        <Text onPress={() => setConsent('accepted')}>choose accepted</Text>
        <Text onPress={() => setConsent('declined')}>choose declined</Text>
      </>
    );
  }

  async function mountProbe() {
    renders.length = 0;
    await renderRouter({ index: Probe }, { initialUrl: '/' });
    await flush();
  }

  test('AC13: returns none when nothing is stored, then updates on a choice', async () => {
    await mountProbe();
    expect(screen.getByText('consent:none')).toBeTruthy();
    await fireEvent.press(screen.getByText('choose accepted'));
    expect(screen.getByText('consent:accepted')).toBeTruthy();
    await fireEvent.press(screen.getByText('choose declined'));
    expect(screen.getByText('consent:declined')).toBeTruthy();
    expect(setItem).toHaveBeenLastCalledWith(KEY, 'declined');
  });

  test('AC13: returns the stored value', async () => {
    store[KEY] = 'declined';
    await mountProbe();
    expect(screen.getByText('consent:declined')).toBeTruthy();
  });

  test('AC5: an unrecognised stored value is returned as none', async () => {
    store[KEY] = 'bogus';
    await mountProbe();
    expect(screen.getByText('consent:none')).toBeTruthy();
  });

  test('AC7: reports loading first, and never loaded-without-choice for a stored value', async () => {
    store[KEY] = 'accepted';
    await mountProbe();
    expect(renders[0]).toEqual({ loading: true, consent: null });
    expect(renders.some((r) => !r.loading && r.consent === null)).toBe(false);
    expect(renders[renders.length - 1]).toEqual({
      loading: false,
      consent: 'accepted',
    });
  });
});

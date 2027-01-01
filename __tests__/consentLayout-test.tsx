import { act, screen } from '@testing-library/react-native';
import { useFonts } from 'expo-font';
import { renderRouter } from 'expo-router/testing-library';
import { Platform } from 'react-native';

import RootLayout from '../app/_layout';
import Index from '../app/index';
import Privacy from '../app/privacy';
import Results from '../app/results';

jest.mock('../global.css', () => ({}));
jest.mock('expo-font', () => ({ useFonts: jest.fn() }));
const mockUseFonts = jest.mocked(useFonts);

const routes = {
  _layout: RootLayout,
  index: Index,
  privacy: Privacy,
  results: Results,
};
const originalOS = Platform.OS;
const originalStorage = Object.getOwnPropertyDescriptor(window, 'localStorage');

beforeEach(() => {
  mockUseFonts.mockReturnValue([true, null]);
  Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: { getItem: () => null, setItem: () => {} },
  });
});

afterEach(() => {
  Object.defineProperty(Platform, 'OS', {
    configurable: true,
    value: originalOS,
  });
  if (originalStorage) {
    Object.defineProperty(window, 'localStorage', originalStorage);
  } else {
    delete (window as unknown as Record<string, unknown>).localStorage;
  }
});

describe('root layout consent banner (#41)', () => {
  test.each(['/', '/results?q=10243', '/privacy'])(
    'AC11: the banner shows on %s',
    async (url) => {
      await renderRouter(routes, { initialUrl: url });
      await act(async () => {
        await jest.advanceTimersByTimeAsync(0);
      });
      expect(screen.getByRole('button', { name: 'Accept' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Decline' })).toBeTruthy();
    },
  );
});

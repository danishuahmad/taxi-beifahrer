import fs from 'node:fs';
import path from 'node:path';

import { fireEvent, screen } from '@testing-library/react-native';
import { useFonts } from 'expo-font';
import { renderRouter } from 'expo-router/testing-library';

import NotFound from '../app/+not-found';
import RootLayout from '../app/_layout';
import Index from '../app/index';

jest.mock('../global.css', () => ({}));
jest.mock('expo-font', () => ({ useFonts: jest.fn() }));
const mockUseFonts = jest.mocked(useFonts);

const routes = { _layout: RootLayout, index: Index, '+not-found': NotFound };
const HEADING = 'Find the most profitable areas for your next fare';
const LINK = 'Go to home';
const MESSAGE = "This page doesn't exist.";
const source = () =>
  fs.readFileSync(path.resolve(__dirname, '../app/+not-found.tsx'), 'utf8');

describe('app/+not-found.tsx', () => {
  beforeEach(() => mockUseFonts.mockReturnValue([true, null]));

  test('AC5: an unknown route shows the message and the home link', async () => {
    await renderRouter(routes, { initialUrl: '/does-not-exist' });
    expect(screen.getByText(MESSAGE)).toBeTruthy();
    expect(screen.getByText(LINK)).toBeTruthy();
    expect(screen.getByRole('link', { name: LINK })).toBeTruthy();
    expect(screen.queryByText(HEADING)).toBeNull();
  });

  test('AC6: pressing "Go to home" navigates to / and shows the home page', async () => {
    await renderRouter(routes, { initialUrl: '/does-not-exist' });
    fireEvent.press(screen.getByText(LINK));
    expect(await screen.findByText(HEADING)).toBeTruthy();
    expect(screen).toHavePathname('/');
    expect(screen.queryByText(MESSAGE)).toBeNull();
  });

  test('AC8: no hardcoded hex colours or numeric font sizes', () => {
    expect(source()).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source()).not.toMatch(/fontSize/);
    expect(source()).not.toMatch(/text-\[\d+/);
  });

  test('AC8: uses the Screen and Text components', () => {
    expect(source()).toMatch(/components\/Screen/);
    expect(source()).toMatch(/components\/Text/);
  });
});

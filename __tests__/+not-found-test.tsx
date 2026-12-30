import fs from 'node:fs';
import path from 'node:path';

import { fireEvent, screen } from '@testing-library/react-native';
import { useFonts } from 'expo-font';
import { renderRouter } from 'expo-router/testing-library';
import * as ReactNative from 'react-native';

import NotFound from '../app/+not-found';
import RootLayout from '../app/_layout';
import Index from '../app/index';
import { gradientColors } from '../theme/theme';

jest.mock('../global.css', () => ({}));
jest.mock('expo-font', () => ({ useFonts: jest.fn() }));
const mockUseFonts = jest.mocked(useFonts);

const routes = { _layout: RootLayout, index: Index, '+not-found': NotFound };
const HOME_HEADING = 'Find the most profitable areas for your next fare';
const UNKNOWN = '/does-not-exist';
const BACK = 'Back to home';
const HEADING = "Wrong turn, this road doesn't exist";
const SUBLINE =
  "The page you are looking for is not on our map. Let's get you back on the route.";
const read = (file: string) =>
  fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

type TreeNode = {
  type?: string;
  props?: { colors?: unknown };
  children?: (TreeNode | string)[] | null;
};

function setWidth(width: number) {
  jest
    .spyOn(ReactNative.Dimensions, 'get')
    .mockReturnValue({ width, height: 800, scale: 1, fontScale: 1 });
}

function findGradient(node: TreeNode | string): TreeNode | undefined {
  if (typeof node === 'string') return undefined;
  if (node.type?.includes('LinearGradient')) return node;
  return node.children?.map(findGradient).find(Boolean);
}

afterEach(() => jest.restoreAllMocks());

describe('app/+not-found.tsx', () => {
  beforeEach(() => mockUseFonts.mockReturnValue([true, null]));

  test('AC1: an unknown route shows 404, the heading and the sub-line', async () => {
    setWidth(1000);
    await renderRouter(routes, { initialUrl: UNKNOWN });
    expect(screen.getByText('404')).toBeTruthy();
    expect(screen.getByRole('header', { name: HEADING })).toBeTruthy();
    expect(screen.getByText(SUBLINE)).toBeTruthy();
    expect(screen.queryByText(HOME_HEADING)).toBeNull();
  });

  test('AC2: the banner has a LinearGradient with the theme colours', async () => {
    setWidth(1000);
    await renderRouter(routes, { initialUrl: UNKNOWN });
    const gradient = findGradient(screen.toJSON() as unknown as TreeNode);
    expect(gradient).toBeDefined();
    expect(gradient?.props?.colors).toEqual(
      gradientColors.map((c) => ReactNative.processColor(c)),
    );
  });

  test('AC3: a "Back to home" button is shown and the old texts are gone', async () => {
    await renderRouter(routes, { initialUrl: UNKNOWN });
    expect(screen.getByRole('button', { name: BACK })).toBeTruthy();
    expect(screen.queryByText("This page doesn't exist.")).toBeNull();
    expect(screen.queryByText('Go to home')).toBeNull();
  });

  test('AC4: pressing "Back to home" navigates to / and shows the home page', async () => {
    await renderRouter(routes, { initialUrl: UNKNOWN });
    await fireEvent.press(screen.getByRole('button', { name: BACK }));
    expect(await screen.findByText(HOME_HEADING)).toBeTruthy();
    expect(screen).toHavePathname('/');
    expect(screen.queryByText(HEADING)).toBeNull();
  });

  test('AC5: the skyline is rendered and hidden from screen readers', async () => {
    await renderRouter(routes, { initialUrl: UNKNOWN });
    expect(screen.queryByTestId('skyline')).toBeNull();
    expect(
      screen.getByTestId('skyline', { includeHiddenElements: true }),
    ).toBeTruthy();
  });

  test.each([768, 1200])(
    'AC8: width %d gives a row layout with the hero first',
    async (width) => {
      setWidth(width);
      await renderRouter(routes, { initialUrl: UNKNOWN });
      const banner = screen.getByTestId('not-found-banner');
      const style = ReactNative.StyleSheet.flatten(banner.props.style) ?? {};
      const className = String(banner.props.className ?? '');
      expect(
        style.flexDirection === 'row' || /\bflex-row\b/.test(className),
      ).toBe(true);
      expect(/\bflex-col\b/.test(className)).toBe(false);
      const json = JSON.stringify(screen.toJSON());
      expect(json.indexOf('404')).toBeGreaterThan(-1);
      expect(json.indexOf('404')).toBeLessThan(json.indexOf('Wrong turn'));
    },
  );

  test.each([767, 375])(
    'AC8: width %d gives a column layout with the hero on top',
    async (width) => {
      setWidth(width);
      await renderRouter(routes, { initialUrl: UNKNOWN });
      const banner = screen.getByTestId('not-found-banner');
      const style = ReactNative.StyleSheet.flatten(banner.props.style) ?? {};
      const className = String(banner.props.className ?? '');
      expect(
        style.flexDirection === 'column' || /\bflex-col\b/.test(className),
      ).toBe(true);
      expect(/\bflex-row\b/.test(className)).toBe(false);
      const json = JSON.stringify(screen.toJSON());
      expect(json.indexOf('404')).toBeLessThan(json.indexOf('Wrong turn'));
    },
  );

  test('AC9: while fonts load, only Loading is shown and no not-found content', async () => {
    mockUseFonts.mockReturnValue([false, null]);
    await renderRouter(routes, { initialUrl: UNKNOWN });
    expect(screen.getByLabelText('Loading')).toBeTruthy();
    expect(screen.queryByText('404')).toBeNull();
    expect(screen.queryByText(HEADING)).toBeNull();
    expect(screen.queryByText(SUBLINE)).toBeNull();
    expect(screen.queryByRole('button', { name: BACK })).toBeNull();
  });

  test.each(['screens/NotFoundScreen.tsx', 'app/+not-found.tsx'])(
    'AC11: %s has no hex colours, numeric font sizes or inline spacing/radius',
    (file) => {
      const src = read(file);
      expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(src).not.toMatch(/fontSize/);
      expect(src).not.toMatch(/text-\[\d+/);
      expect(src).not.toMatch(
        /\b(margin|padding|borderRadius|gap)[A-Za-z]*\s*:\s*\d/,
      );
      expect(src).not.toMatch(/\b(p|m|px|py|gap|rounded)-\[\d+/);
    },
  );
});

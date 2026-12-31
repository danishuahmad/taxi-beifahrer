import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import fs from 'node:fs';
import path from 'node:path';
import * as ReactNative from 'react-native';

import { HomeScreen } from '../screens/HomeScreen';
import * as dummyApi from '../services/dummyApi';
import { wideBreakpoint } from '../theme/theme';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const PAGE = 'home-page';
const BANNER = 'home-banner';
const SKYLINE = 'skyline';
const HEADING = 'Find the most profitable areas for your next fare';
const SUBLINE = 'Taxi Beifahrer shows you where demand is highest, right now.';
const PLACEHOLDER = 'Search a city or area';
const FRIED = '10243 - Friedrichshain Berlin';
const LOAD_FAILED = 'Could not load zip codes.';

function setWidth(width: number, height = 800) {
  jest
    .spyOn(ReactNative.Dimensions, 'get')
    .mockReturnValue({ width, height, scale: 1, fontScale: 1 });
}

const classOf = (node: { props: Record<string, unknown> }) =>
  String(node.props.className);

type Json = ReturnType<typeof screen.toJSON>;
type JsonNode = Exclude<Json, null | unknown[]>;

function flat(tree: unknown): JsonNode[] {
  if (tree === null || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap((t) => flat(t));
  const node = tree as JsonNode;
  return [node, ...(node.children ?? []).flatMap((c) => flat(c as unknown))];
}

const isScroller = (n: { type: unknown }) => String(n.type) === 'RCTScrollView';
const scrollViews = () => flat(screen.toJSON()).filter(isScroller);

// Each test renders the full zip code list, which is slow under full-suite load.
jest.setTimeout(30000);

afterEach(() => {
  jest.restoreAllMocks();
  mockPush.mockClear();
});

describe.each([768, 1000, 1440])('wide home at width %i', (width) => {
  beforeEach(() => setWidth(width));

  test('AC1: the page is a window-high container, not a ScrollView', async () => {
    await render(<HomeScreen />);
    await screen.findByRole('button', { name: FRIED });
    const page = screen.getByTestId(PAGE);
    expect(isScroller(page as unknown as { type: unknown })).toBe(false);
    expect(classOf(page)).toMatch(/\bflex-1\b/);
    expect(classOf(page)).not.toMatch(/(^|\s)h-/);
  });

  test('AC1: the only vertical scroller is the dropdown list, inside the page', async () => {
    await render(<HomeScreen />);
    await screen.findByRole('button', { name: FRIED });
    const scrollers = scrollViews();
    expect(scrollers).toHaveLength(1);
    const page = JSON.stringify(
      flat(screen.toJSON()).find((n) => n.props?.testID === PAGE),
    );
    expect(page).toContain(FRIED);
  });

  test('AC1: no scroller wraps the page while the list is loading', async () => {
    jest
      .spyOn(dummyApi, 'getBerlinZipCodes')
      .mockReturnValue(new Promise(() => {}));
    await render(<HomeScreen />);
    expect(screen.getByText('Loading zip codes...')).toBeTruthy();
    expect(scrollViews()).toHaveLength(0);
  });

  test('AC2: banner holds the hero text and search card, skyline is last in the page', async () => {
    await render(<HomeScreen />);
    await screen.findByRole('button', { name: FRIED });
    const page = flat(screen.toJSON()).find((n) => n.props?.testID === PAGE)!;
    const banner = within(screen.getByTestId(BANNER));
    expect(banner.getByText(HEADING)).toBeTruthy();
    expect(banner.getByText(SUBLINE)).toBeTruthy();
    expect(banner.getByPlaceholderText(PLACEHOLDER)).toBeTruthy();
    expect(banner.getByRole('button', { name: 'Search' })).toBeTruthy();
    const kids = (page.children ?? []).filter(
      (c): c is JsonNode => typeof c === 'object',
    );
    const last = kids[kids.length - 1];
    expect(last.props.testID).toBe(SKYLINE);
    expect(kids.some((k) => k.props.testID === BANNER)).toBe(true);
    // Banner takes the leftover height so the skyline sits at the bottom.
    expect(classOf(screen.getByTestId(BANNER))).toMatch(/\bflex-1\b/);
    expect(classOf(screen.getByTestId(BANNER))).toMatch(/\bmin-h-0\b/);
  });

  test('AC2: the banner is a row', async () => {
    await render(<HomeScreen />);
    expect(classOf(screen.getByTestId(BANNER))).toMatch(/\bflex-row\b/);
  });

  test('AC3: the open dropdown list is a ScrollView holding the options', async () => {
    await render(<HomeScreen />);
    const option = await screen.findByRole('button', { name: FRIED });
    const [list] = scrollViews();
    expect(list).toBeTruthy();
    expect(JSON.stringify(list)).toContain(FRIED);
    expect(classOf(list as never)).toMatch(/\bmax-h-/);
    expect(classOf(list as never)).toMatch(/\bmin-h-0\b/);
    expect(option).toBeTruthy();
    expect(screen.getAllByRole('button').length).toBeGreaterThan(100);
  });

  test('AC3: the search card and Search button stay rendered with the list open', async () => {
    await render(<HomeScreen />);
    await screen.findByRole('button', { name: FRIED });
    expect(screen.getByPlaceholderText(PLACEHOLDER)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Search' })).toBeTruthy();
    // Search button is outside the scrolling list.
    const [list] = scrollViews();
    expect(JSON.stringify(list)).not.toContain('"Search"');
  });

  test('AC3: the card can shrink so the list yields before the page overflows', async () => {
    await render(<HomeScreen />);
    await screen.findByRole('button', { name: FRIED });
    const field = screen.getByPlaceholderText(PLACEHOLDER);
    const card = flat(screen.toJSON()).find(
      (n) =>
        JSON.stringify(n.children).includes(PLACEHOLDER) &&
        /\bshrink\b/.test(String(n.props?.className)),
    );
    expect(field).toBeTruthy();
    expect(card).toBeTruthy();
    expect(String(card!.props.className)).toMatch(/\bmin-h-0\b/);
  });

  test('AC3: a short window keeps a minimum page height', async () => {
    setWidth(width, 400);
    await render(<HomeScreen />);
    expect(classOf(screen.getByTestId(PAGE))).toMatch(/\bmin-h-/);
  });
});

describe.each([767, 375])('narrow home at width %i', (width) => {
  beforeEach(() => setWidth(width));

  test('AC4: the whole page is one vertical ScrollView', async () => {
    await render(<HomeScreen />);
    await screen.findByRole('button', { name: FRIED });
    expect(screen.queryByTestId(PAGE)).toBeNull();
    const scrollers = scrollViews();
    // Page scroller plus the dropdown list.
    expect(scrollers.length).toBeGreaterThanOrEqual(2);
    const outer = JSON.stringify(scrollers[0]);
    expect(outer).toContain(HEADING);
    expect(outer).toContain(PLACEHOLDER);
    expect(outer).toContain('"skyline"');
  });

  test('AC4: the layout is stacked with the hero text on top', async () => {
    await render(<HomeScreen />);
    const banner = screen.getByTestId(BANNER);
    expect(classOf(banner)).toMatch(/\bflex-col\b/);
    expect(classOf(banner)).not.toMatch(/\bflex-row\b/);
    expect(classOf(banner)).not.toMatch(/\bflex-1\b/);
    const json = JSON.stringify(screen.toJSON());
    expect(json.indexOf(HEADING)).toBeGreaterThan(-1);
    expect(json.indexOf(HEADING)).toBeLessThan(json.indexOf(PLACEHOLDER));
  });

  test('AC4: the skyline is still rendered', async () => {
    await render(<HomeScreen />);
    expect(
      screen.getByTestId(SKYLINE, { includeHiddenElements: true }),
    ).toBeTruthy();
  });
});

describe('AC1/AC4: the breakpoint', () => {
  test('AC1: wide starts exactly at wideBreakpoint', async () => {
    expect(wideBreakpoint).toBe(768);
    setWidth(wideBreakpoint);
    await render(<HomeScreen />);
    expect(screen.getByTestId(PAGE)).toBeTruthy();
  });

  test('AC4: one pixel below wideBreakpoint is narrow', async () => {
    setWidth(wideBreakpoint - 1);
    await render(<HomeScreen />);
    expect(screen.queryByTestId(PAGE)).toBeNull();
  });

  test('AC4: resizing across 768 switches layout without errors', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    setWidth(1000);
    const { rerender } = await render(<HomeScreen />);
    expect(screen.getByTestId(PAGE)).toBeTruthy();
    for (const width of [500, 1000]) {
      setWidth(width);
      await act(async () => {
        const window = { width, height: 800, scale: 1, fontScale: 1 };
        ReactNative.Dimensions.set({ window, screen: window });
      });
      await rerender(<HomeScreen />);
      expect(screen.queryByTestId(PAGE) !== null).toBe(width >= 768);
      expect(screen.getByText(HEADING)).toBeTruthy();
    }
    expect(error).not.toHaveBeenCalled();
  }, 30000);
});

describe.each([1000, 375])('AC5: behaviour at width %i', (width) => {
  beforeEach(() => setWidth(width));

  test('AC5: heading, sub-line and search field are shown', async () => {
    await render(<HomeScreen />);
    expect(screen.getByRole('header', { name: HEADING })).toBeTruthy();
    expect(screen.getByText(SUBLINE)).toBeTruthy();
    expect(screen.getByLabelText(PLACEHOLDER)).toBeTruthy();
  });

  test('AC5: typing filters the dropdown', async () => {
    await render(<HomeScreen />);
    await screen.findByRole('button', { name: FRIED });
    await fireEvent.changeText(screen.getByPlaceholderText(PLACEHOLDER), '102');
    expect(screen.getByRole('button', { name: FRIED })).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: '14199 - Dahlem Berlin' }),
    ).toBeNull();
  });

  test('AC5: loading text shows and Search is disabled while loading', async () => {
    jest
      .spyOn(dummyApi, 'getBerlinZipCodes')
      .mockReturnValue(new Promise(() => {}));
    await render(<HomeScreen />);
    expect(screen.getByText('Loading zip codes...')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });

  test('AC5: a load failure shows the message and Try again reloads', async () => {
    const spy = jest
      .spyOn(dummyApi, 'getBerlinZipCodes')
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValue([
        { zip: '10243', area: 'Friedrichshain', city: 'Berlin' },
      ]);
    await render(<HomeScreen />);
    expect(await screen.findByText(LOAD_FAILED)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('button', { name: FRIED })).toBeTruthy();
    expect(screen.queryByText(LOAD_FAILED)).toBeNull();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  test('AC5: no matches shows "No zip codes found"', async () => {
    await render(<HomeScreen />);
    await screen.findByRole('button', { name: FRIED });
    await fireEvent.changeText(
      screen.getByPlaceholderText(PLACEHOLDER),
      'zzzz',
    );
    expect(screen.getByText('No zip codes found')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });

  test('AC5: Search is disabled until a zip is chosen, then opens /results?q=<zip>', async () => {
    await render(<HomeScreen />);
    await screen.findByRole('button', { name: FRIED });
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Search' }));
    expect(mockPush).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: FRIED }));
    expect(screen.getByPlaceholderText(PLACEHOLDER).props.value).toBe(FRIED);
    expect(screen.getByRole('button', { name: 'Search' })).toBeEnabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Search' }));
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/results?q=10243');
  });
});

describe('AC7: the home screen has no hardcoded styling', () => {
  const source = fs.readFileSync(
    path.resolve(__dirname, '..', 'screens/HomeScreen.tsx'),
    'utf8',
  );

  test('AC7: no hex colours, inline font sizes, spacing or radius', () => {
    expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(source).not.toMatch(/fontSize\s*:/);
    expect(source).not.toMatch(
      /\b(padding|margin|gap|borderRadius)\w*\s*:\s*\d/,
    );
    expect(source).not.toMatch(/\b(?:text|p|m|gap|rounded)-\[\d/);
    expect(source).not.toMatch(/style=\{\{/);
  });

  test('AC7: imports only existing packages (no new dependency)', () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '..', 'package.json'), 'utf8'),
    ) as { dependencies: Record<string, string> };
    const deps = Object.keys(pkg.dependencies);
    const imports = [...source.matchAll(/from '([^'.][^']*)'/g)].map(
      (m) => m[1],
    );
    for (const name of imports) {
      expect(deps.some((d) => name === d || name.startsWith(`${d}/`))).toBe(
        true,
      );
    }
  });
});

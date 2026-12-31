import fs from 'node:fs';
import path from 'node:path';

import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { BerlinMap } from '../components/BerlinMap';
import { ResultsScreen } from '../screens/ResultsScreen';
import { getBerlinRows } from '../services/dummyApi';
import { wideBreakpoint } from '../theme/theme';

const mockParams: { q?: string | string[] } = {};
const mockRouter = {
  back: jest.fn(),
  replace: jest.fn(),
  setParams: jest.fn(),
  canGoBack: jest.fn(),
};
const mockDraw = { fail: false };
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
}));
jest.mock('../services/dummyApi', () => ({
  getBerlinRows: jest.fn(),
  getBerlinZipCodes: () => Promise.resolve([]),
}));
jest.mock('react-native-svg', () => {
  const actual = jest.requireActual('react-native-svg');
  const { Rect: RealRect } = actual;
  return {
    __esModule: true,
    ...actual,
    default: actual.default,
    Rect: (props: object) => {
      if (mockDraw.fail) throw new Error('draw failed');
      return jest.requireActual('react').createElement(RealRect, props);
    },
  };
});

const MAP_LABEL = 'Map of Berlin';
const LIST_TITLE = 'Busiest first';
const LOADING = 'Loading areas...';
const NOTICE = 'The map could not be shown.';
const PAGE = 'results-page';
const MAP_ID = 'berlin-map';
const LIST = 'results-list';
const ASPECT = 'aspectRatio';

const mockGet = jest.mocked(getBerlinRows);

const read = (file: string) =>
  fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

function setWidth(width: number, height = 800) {
  jest
    .spyOn(ReactNative.Dimensions, 'get')
    .mockReturnValue({ width, height, scale: 1, fontScale: 1 });
}

const ZIPS = ['10557', '10117', '10405', '10243', '10961', '10585'];

function rowsFor(count: number) {
  return [10, 11, 12, 13, 14, 15, 16].flatMap((slot) =>
    Array.from({ length: count }, (_, i) => ({
      slot,
      area: `Area ${i}`,
      city: 'Berlin',
      zip: ZIPS[i % ZIPS.length],
      events: 1 + (i % 5),
      busyness: 'busy' as const,
    })),
  );
}

function single() {
  return rowsFor(1);
}

const classOf = (node: { props: Record<string, unknown> }) =>
  String(node.props.className);

type Json = ReturnType<typeof screen.toJSON>;
type JsonNode = Exclude<Json, null | unknown[]>;

function flat(tree: unknown): JsonNode[] {
  if (tree === null || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap((t) => flat(t));
  const node = tree as JsonNode;
  return [node, ...(node.children ?? []).flatMap((c) => flat(c))];
}

const isScroller = (n: { type: unknown }) => String(n.type) === 'RCTScrollView';
const scrollViews = () => flat(screen.toJSON()).filter(isScroller);

beforeEach(() => {
  delete mockParams.q;
  mockDraw.fail = false;
  jest.spyOn(Date.prototype, 'getHours').mockReturnValue(10);
  mockGet.mockImplementation(() => Promise.resolve(rowsFor(6)));
  setWidth(1000);
});

afterEach(() => {
  jest.restoreAllMocks();
  mockGet.mockReset();
});

describe.each([768, 1000, 1440])('wide layout at width %i', (width) => {
  beforeEach(() => setWidth(width));

  test('AC1: the page is a window-high container with no page ScrollView', async () => {
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    const page = screen.getByTestId(PAGE);
    expect(classOf(page)).toMatch(/\bflex-1\b/);
    expect(classOf(page)).not.toMatch(/(^|\s)h-/);
    // The only vertical scroller is the list; nothing wraps the whole page.
    const scrollers = scrollViews();
    expect(scrollers).toHaveLength(1);
    expect(scrollers[0].props.testID).toBe(LIST);
    expect(isScroller(page)).toBe(false);
  });

  test('AC1: header, title and map stay visible inside the page', async () => {
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    const page = screen.getByTestId(PAGE);
    expect(page).toBeTruthy();
    expect(
      screen.getByRole('header', { name: 'Busy areas in Berlin' }),
    ).toBeTruthy();
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
    expect(screen.getByText('Best pick')).toBeTruthy();
    expect(screen.getByText('Very busy')).toBeTruthy();
  });

  test('AC2: the list column is a ScrollView that holds the area list', async () => {
    mockGet.mockImplementation(() => Promise.resolve(rowsFor(6)));
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    const list = screen.getByTestId(LIST);
    expect(isScroller(list)).toBe(true);
    // The heading stays in place above the scrolling rows.
    expect(screen.getByText(LIST_TITLE)).toBeTruthy();
    expect(within(list).queryByText(LIST_TITLE)).toBeNull();
    // The map is not inside the scrolling list.
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
    expect(within(list).queryByLabelText(MAP_LABEL)).toBeNull();
    expect(within(list).getByText('Area 0')).toBeTruthy();
  });

  test('AC2: with many rows the list still scrolls inside and the page does not', async () => {
    mockGet.mockImplementation(() => Promise.resolve(rowsFor(6)));
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    expect(screen.getAllByText(/^Area \d$/).length).toBeGreaterThanOrEqual(6);
    expect(scrollViews()).toHaveLength(1);
    expect(screen.getByTestId(LIST).props.testID).toBe(LIST);
  });

  test('AC3: map and list are columns of one row that share the height', async () => {
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    const layout = screen.getByTestId('results-layout');
    expect(classOf(layout)).toMatch(/\bflex-row\b/);
    expect(classOf(layout)).toMatch(/\bflex-1\b/);
    expect(classOf(layout)).toMatch(/\bmin-h-0\b/);
  });

  test('AC3: the map keeps the Berlin aspect ratio and fills the column', async () => {
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    const map = screen.getByTestId(MAP_ID);
    expect(classOf(map)).toMatch(/\bflex-1\b/);
    expect(classOf(map)).toMatch(/\bmin-h-0\b/);
    const image = screen.getByLabelText(MAP_LABEL);
    const style = ReactNative.StyleSheet.flatten(image.props.style);
    expect(style[ASPECT]).toBeGreaterThan(0);
    expect(classOf(image)).toMatch(/\bmax-w-full\b/);
    expect(classOf(image)).not.toMatch(/(^|\s)w-full/);
  });

  test('AC4: the single-area view is contained, with its hours in the list', async () => {
    mockGet.mockImplementation(() => Promise.resolve(single()));
    await render(<ResultsScreen />);
    expect(await screen.findByRole('header', { name: 'Area 0' })).toBeTruthy();
    expect(screen.getByTestId(PAGE)).toBeTruthy();
    const scrollers = scrollViews();
    expect(scrollers).toHaveLength(1);
    expect(scrollers[0].props.testID).toBe(LIST);
    expect(screen.getByText('Be there at')).toBeTruthy();
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
    const list = within(screen.getByTestId(LIST));
    expect(list.getByText('15:00 to 16:00')).toBeTruthy();
  });
});

describe.each([767, 375])('narrow layout at width %i', (width) => {
  beforeEach(() => setWidth(width));

  test('AC5: the whole page scrolls and there is no contained page or list', async () => {
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    expect(screen.queryByTestId(PAGE)).toBeNull();
    expect(screen.queryByTestId(LIST)).toBeNull();
    const scrollers = scrollViews();
    expect(scrollers).toHaveLength(1);
    // Map and list both sit inside the one page scroller.
    const inside = JSON.stringify(scrollers[0]);
    expect(inside).toContain(MAP_LABEL);
    expect(inside).toContain(LIST_TITLE);
  });

  test('AC5: the map is stacked above the list', async () => {
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    const layout = screen.getByTestId('results-layout');
    expect(classOf(layout)).toMatch(/\bflex-col\b/);
    expect(classOf(layout)).not.toMatch(/\bflex-1\b/);
    const json = JSON.stringify(screen.toJSON());
    expect(json.indexOf(MAP_LABEL)).toBeLessThan(json.indexOf(LIST_TITLE));
  });

  test('AC5: the map is not stretched to fill a column', async () => {
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    expect(classOf(screen.getByTestId(MAP_ID))).not.toMatch(/\bflex-1\b/);
  });

  test('AC5: the single-area view also scrolls as a page', async () => {
    mockGet.mockImplementation(() => Promise.resolve(single()));
    await render(<ResultsScreen />);
    await screen.findByRole('header', { name: 'Area 0' });
    expect(screen.queryByTestId(PAGE)).toBeNull();
    expect(scrollViews()).toHaveLength(1);
    expect(screen.queryByTestId(LIST)).toBeNull();
  });
});

describe('AC1/AC5: the breakpoint', () => {
  test('AC1: the wide layout starts exactly at wideBreakpoint', async () => {
    expect(wideBreakpoint).toBe(768);
    setWidth(wideBreakpoint);
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    expect(screen.getByTestId(PAGE)).toBeTruthy();
  });

  test('AC5: one pixel below wideBreakpoint is narrow', async () => {
    setWidth(wideBreakpoint - 1);
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    expect(screen.queryByTestId(PAGE)).toBeNull();
  });

  test('error case: a very short window keeps a minimum height', async () => {
    setWidth(1000, 400);
    await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    expect(classOf(screen.getByTestId(PAGE))).toMatch(/\bmin-h-/);
    // The map keeps a readable minimum height instead of shrinking to nothing.
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
  });

  test('error case: resizing across 768 switches layout without errors', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    setWidth(1000);
    const { rerender } = await render(<ResultsScreen />);
    await screen.findByText(LIST_TITLE);
    expect(screen.getByTestId(PAGE)).toBeTruthy();
    for (const width of [500, 1000, 700, 900]) {
      setWidth(width);
      await act(async () => {
        const window = { width, height: 800, scale: 1, fontScale: 1 };
        ReactNative.Dimensions.set({ window, screen: window });
      });
      await rerender(<ResultsScreen />);
      await screen.findByText(LIST_TITLE);
      expect(screen.queryByTestId(PAGE) !== null).toBe(width >= 768);
      expect(screen.queryByTestId(LIST) !== null).toBe(width >= 768);
      expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
    }
    expect(error).not.toHaveBeenCalled();
  });
});

describe.each([1000, 375])('AC6: states at width %i', (width) => {
  beforeEach(() => setWidth(width));

  test('AC6: loading shows the loading text and neither map nor list', async () => {
    mockGet.mockImplementation(() => new Promise(() => {}));
    await render(<ResultsScreen />);
    expect(screen.getByText(LOADING)).toBeTruthy();
    expect(screen.queryByLabelText(MAP_LABEL)).toBeNull();
    expect(screen.queryByText(LIST_TITLE)).toBeNull();
  });

  test('AC6: loading goes away when the data arrives', async () => {
    let release: () => void = () => {};
    mockGet.mockImplementation(
      () =>
        new Promise((resolve) => {
          release = () => resolve(rowsFor(6));
        }),
    );
    await render(<ResultsScreen />);
    expect(screen.getByText(LOADING)).toBeTruthy();
    await act(async () => release());
    await screen.findByText(LIST_TITLE);
    expect(screen.queryByText(LOADING)).toBeNull();
  });

  test('AC6: an error shows "Try again", which loads again', async () => {
    mockGet.mockRejectedValueOnce(new Error('network'));
    await render(<ResultsScreen />);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByLabelText(MAP_LABEL)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(LIST_TITLE)).toBeTruthy();
    expect(mockGet).toHaveBeenCalledTimes(2);
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
  });

  test('AC6: no match shows "No areas found" and an empty map', async () => {
    mockGet.mockImplementation(() => Promise.resolve([]));
    await render(<ResultsScreen />);
    expect(await screen.findByText('No areas found')).toBeTruthy();
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
    expect(screen.queryAllByTestId(/^pin-/)).toHaveLength(0);
  });

  test('AC6: a map failure shows the notice and the list is still there', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockDraw.fail = true;
    await render(<ResultsScreen />);
    expect(await screen.findByText(NOTICE)).toBeTruthy();
    expect(screen.queryByLabelText(MAP_LABEL)).toBeNull();
    expect(screen.getByText(LIST_TITLE)).toBeTruthy();
  });
});

describe('AC6: BerlinMap fill', () => {
  test.each([false, true])(
    'AC6: fill=%p keeps the map, its aspect ratio and the legend',
    async (fill) => {
      await render(
        <BerlinMap
          fill={fill}
          pins={[{ zip: '10117', events: 3, busyness: 'busy' }]}
        />,
      );
      const image = screen.getByLabelText(MAP_LABEL);
      const ratio = ReactNative.StyleSheet.flatten(image.props.style)[ASPECT];
      expect(ratio).toBeGreaterThan(1);
      expect(screen.getByText('Very busy')).toBeTruthy();
      expect(screen.getByText('© OpenStreetMap')).toBeTruthy();
      expect(screen.getByTestId('pin-10117')).toBeTruthy();
    },
  );

  test('AC3: fill makes the map take the leftover height, default does not', async () => {
    const { unmount } = await render(<BerlinMap pins={[]} />);
    expect(classOf(screen.getByTestId(MAP_ID))).not.toMatch(/\bflex-1\b/);
    await unmount();
    await render(<BerlinMap pins={[]} fill />);
    expect(classOf(screen.getByTestId(MAP_ID))).toMatch(/\bflex-1\b/);
  });

  test('AC3: the aspect ratio is the same with and without fill', async () => {
    const { unmount } = await render(<BerlinMap pins={[]} />);
    const a = ReactNative.StyleSheet.flatten(
      screen.getByLabelText(MAP_LABEL).props.style,
    )[ASPECT];
    await unmount();
    await render(<BerlinMap pins={[]} fill />);
    const b = ReactNative.StyleSheet.flatten(
      screen.getByLabelText(MAP_LABEL).props.style,
    )[ASPECT];
    expect(b).toBe(a);
  });

  test('AC6: with fill, a failing map still shows the notice', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockDraw.fail = true;
    await render(<BerlinMap pins={[]} fill />);
    expect(screen.getByText(NOTICE)).toBeTruthy();
  });
});

describe('AC8: results files carry no hardcoded styling', () => {
  test.each([
    'screens/ResultsScreen.tsx',
    'components/MapCard.tsx',
    'components/BerlinMap.tsx',
  ])('AC8: %s has no hex colours or inline sizes', (file) => {
    const source = read(file);
    expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(source).not.toMatch(/fontSize\s*:/);
    expect(source).not.toMatch(
      /\b(padding|margin|gap|borderRadius|height|width)\w*\s*:\s*\d/,
    );
    expect(source).not.toMatch(/\b(?:text|p|m|gap|rounded)-\[\d/);
  });

  test('AC8: ResultsScreen has no inline style objects', () => {
    expect(read('screens/ResultsScreen.tsx')).not.toMatch(/style=\{\{/);
  });
});

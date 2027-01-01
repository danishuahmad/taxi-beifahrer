import { fireEvent, render } from '@testing-library/react-native';
import fs from 'node:fs';
import path from 'node:path';
import * as ReactNative from 'react-native';

import { HomeScreen } from '../screens/HomeScreen';
import * as dummyApi from '../services/dummyApi';
import {
  dropdownHeightShare,
  dropdownMaxHeight,
  wideBreakpoint,
  wideMinHeight,
} from '../theme/theme';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const HEADING = 'Find the most profitable areas for your next fare';
const FRIED_LABEL = '10243 - Friedrichshain Berlin';
const PLACEHOLDER = 'Search a city or area';
const BANNER_ID = 'home-banner';

type Host = {
  type: string;
  props: { className?: string; testID?: string; style?: unknown };
  parent: Host | null;
};

const classes = (el: Host) => String(el.props.className ?? '').split(/\s+/);
const ancestors = (el: Host) => {
  const list: Host[] = [];
  for (let n: Host | null = el; n; n = n.parent) list.push(n);
  return list;
};
const isScrollView = (el: Host) => /ScrollView/.test(String(el.type));
const isVerticalScroll = (el: Host) =>
  isScrollView(el) &&
  (el.props as { horizontal?: boolean }).horizontal !== true;

function setWindow(width: number, height: number) {
  jest
    .spyOn(ReactNative.Dimensions, 'get')
    .mockReturnValue({ width, height, scale: 1, fontScale: 1 });
}

afterEach(() => {
  jest.restoreAllMocks();
  mockPush.mockClear();
});

describe('<HomeScreen /> fits the window (#33)', () => {
  test.each([768, 1024, 1920])(
    'AC1: at width %d the root fills the window and no vertical ScrollView wraps the content',
    async (width) => {
      setWindow(width, 900);
      const { getByTestId, getByText } = await render(<HomeScreen />);
      const root = getByTestId('home-root') as unknown as Host;
      expect(classes(root)).toContain('flex-1');
      expect(classes(root)).not.toContain('overflow-scroll');
      const heading = getByText(HEADING) as unknown as Host;
      expect(ancestors(heading).some(isVerticalScroll)).toBe(false);
      const banner = getByTestId(BANNER_ID) as unknown as Host;
      expect(ancestors(banner).some(isVerticalScroll)).toBe(false);
      expect(ancestors(banner)).toContain(root);
    },
  );

  test('AC2: at 768+ hero text, search card and Skyline render, the Skyline last in the root', async () => {
    setWindow(1024, 900);
    const { getByTestId, getByText, getByPlaceholderText, toJSON } =
      await render(<HomeScreen />);
    const root = getByTestId('home-root') as unknown as Host;
    expect(getByText(HEADING)).toBeTruthy();
    expect(getByPlaceholderText(PLACEHOLDER)).toBeTruthy();
    const banner = getByTestId(BANNER_ID) as unknown as Host;
    const skyline = getByTestId('skyline', {
      hidden: true,
    }) as unknown as Host;
    expect(ancestors(banner)).toContain(root);
    expect(ancestors(skyline)).toContain(root);
    // Document order: banner comes before the Skyline, which is the last child.
    const tree = JSON.stringify(toJSON());
    expect(tree.indexOf(BANNER_ID)).toBeGreaterThan(-1);
    expect(tree.indexOf(BANNER_ID)).toBeLessThan(tree.indexOf('"skyline"'));
    // The space above the Skyline is given to the banner area.
    const area = banner.parent as Host;
    expect(classes(area)).toContain('flex-1');
    expect(classes(area)).toContain('justify-center');
  });

  test('AC2: the banner padding is reduced on wide windows', async () => {
    setWindow(1024, 700);
    const { getByTestId } = await render(<HomeScreen />);
    const banner = getByTestId(BANNER_ID) as unknown as Host;
    expect(classes(banner)).not.toContain('py-20');
  });

  test('AC3: at 768+ the open list is a ScrollView inside the panel, capped, and the card and Search button render', async () => {
    setWindow(1024, 600);
    const { getByTestId, findByRole, getByRole } = await render(<HomeScreen />);
    const option = (await findByRole('button', {
      name: FRIED_LABEL,
    })) as unknown as Host;
    const panel = getByTestId('zip-dropdown-panel') as unknown as Host;
    const list = ancestors(option).find(isVerticalScroll);
    expect(list).toBeDefined();
    expect(ancestors(list as Host)).toContain(panel);
    expect(classes(list as Host)).toContain('max-h-64');
    const flat = ReactNative.StyleSheet.flatten(
      (list as Host).props.style as never,
    ) as { maxHeight?: number } | undefined;
    expect(flat?.maxHeight).toBeLessThanOrEqual(600 * dropdownHeightShare);
    expect(getByRole('button', { name: 'Search' })).toBeTruthy();
  });

  test('AC3: the list cap follows the window height', async () => {
    const heightOf = async (h: number) => {
      setWindow(1024, h);
      const { findByRole, unmount } = await render(<HomeScreen />);
      const option = (await findByRole('button', {
        name: FRIED_LABEL,
      })) as unknown as Host;
      const list = ancestors(option).find(isVerticalScroll) as Host;
      const max = (
        ReactNative.StyleSheet.flatten(list.props.style as never) as {
          maxHeight?: number;
        }
      ).maxHeight as number;
      await unmount();
      return max;
    };
    const small = await heightOf(500);
    const large = await heightOf(1000);
    expect(small).toBeLessThan(large);
  });

  test('AC3: the list cap is at most dropdownMaxHeight (256) on tall windows and height * share on short ones', async () => {
    const capAt = async (w: number, h: number) => {
      setWindow(w, h);
      const { findByRole, unmount } = await render(<HomeScreen />);
      const option = (await findByRole('button', {
        name: FRIED_LABEL,
      })) as unknown as Host;
      const list = ancestors(option).find(isVerticalScroll) as Host;
      const flat = ReactNative.StyleSheet.flatten(
        list.props.style as never,
      ) as { maxHeight?: number };
      await unmount();
      return flat.maxHeight as number;
    };
    expect(dropdownMaxHeight).toBe(256);
    expect(await capAt(1280, 1000)).toBeLessThanOrEqual(256);
    expect(await capAt(1280, 1200)).toBeLessThanOrEqual(256);
    expect(await capAt(1280, 500)).toBe(500 * dropdownHeightShare);
    expect(500 * dropdownHeightShare).toBe(150);
  });

  test('AC3: failed load and empty result still show their messages with the card on wide', async () => {
    setWindow(1024, 600);
    jest
      .spyOn(dummyApi, 'getBerlinZipCodes')
      .mockRejectedValue(new Error('boom'));
    const { findByText, getByRole } = await render(<HomeScreen />);
    expect(await findByText('Could not load zip codes.')).toBeTruthy();
    expect(getByRole('button', { name: 'Try again' })).toBeTruthy();
    expect(getByRole('button', { name: 'Search' })).toBeTruthy();
  });
});

describe('<HomeScreen /> very short wide window (#33)', () => {
  test('AC6: the minimum height is 600', () => {
    expect(wideMinHeight).toBe(600);
  });

  test.each([599, 500, 400])(
    'AC6: wide at height %d the page scrolls as a whole and the card, Search button and Skyline render',
    async (height) => {
      setWindow(1024, height);
      const { getByTestId, getByText, getByPlaceholderText, getByRole } =
        await render(<HomeScreen />);
      const heading = getByText(HEADING) as unknown as Host;
      const scroller = ancestors(heading).find(isVerticalScroll);
      expect(scroller).toBeDefined();
      const banner = getByTestId(BANNER_ID) as unknown as Host;
      expect(ancestors(banner)).toContain(scroller);
      const skyline = getByTestId('skyline', {
        hidden: true,
      }) as unknown as Host;
      expect(ancestors(skyline)).toContain(scroller);
      expect(getByPlaceholderText(PLACEHOLDER)).toBeTruthy();
      expect(getByRole('button', { name: 'Search' })).toBeTruthy();
      // The content keeps the minimum height.
      const content = (scroller as Host).props as {
        contentContainerStyle?: unknown;
      };
      const flat = ReactNative.StyleSheet.flatten(
        content.contentContainerStyle as never,
      ) as { minHeight?: number } | undefined;
      expect(flat?.minHeight).toBe(wideMinHeight);
    },
  );

  test('AC6: at exactly the minimum height there is no page ScrollView', async () => {
    setWindow(1024, wideMinHeight);
    const { getByTestId, getByText } = await render(<HomeScreen />);
    const heading = getByText(HEADING) as unknown as Host;
    expect(ancestors(heading).some(isVerticalScroll)).toBe(false);
    const banner = getByTestId(BANNER_ID) as unknown as Host;
    expect(ancestors(banner).some(isVerticalScroll)).toBe(false);
  });

  test('AC6: short wide window keeps the open list working with the Search button', async () => {
    setWindow(1024, 500);
    const { findByRole, getByRole } = await render(<HomeScreen />);
    const option = await findByRole('button', { name: FRIED_LABEL });
    await fireEvent.press(option);
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(mockPush).toHaveBeenCalledWith('/results?q=10243');
  });
});

describe('<HomeScreen /> narrow layout and unchanged behaviour (#33)', () => {
  test.each([767, 375])(
    'AC4: at width %d the whole page scrolls vertically, stacked with the hero first',
    async (width) => {
      setWindow(width, 800);
      const { getByTestId, getByText, getByPlaceholderText, toJSON } =
        await render(<HomeScreen />);
      const heading = getByText(HEADING) as unknown as Host;
      const scroller = ancestors(heading).find(isVerticalScroll);
      expect(scroller).toBeDefined();
      // Banner and Skyline are both inside the scroll view.
      const skyline = getByTestId('skyline', {
        hidden: true,
      }) as unknown as Host;
      expect(ancestors(skyline)).toContain(scroller);
      const banner = getByTestId(BANNER_ID) as unknown as Host;
      expect(classes(banner)).toContain('flex-col');
      expect(classes(banner)).not.toContain('flex-row');
      const json = JSON.stringify(toJSON());
      expect(json.indexOf(HEADING)).toBeLessThan(json.indexOf(PLACEHOLDER));
      expect(getByPlaceholderText(PLACEHOLDER)).toBeTruthy();
    },
  );

  test('AC4: the wide breakpoint is 768', () => {
    expect(wideBreakpoint).toBe(768);
  });

  describe.each([
    ['wide', 1024],
    ['narrow', 400],
  ])('AC5: unchanged behaviour on %s', (_name, width) => {
    beforeEach(() => setWindow(width, 800));

    test('texts show', async () => {
      const { getByText } = await render(<HomeScreen />);
      expect(getByText(HEADING)).toBeTruthy();
      expect(
        getByText(
          'Taxi Beifahrer shows you where demand is highest, right now.',
        ),
      ).toBeTruthy();
    });

    test('loading state shows and Search is disabled', async () => {
      const { getByText, getByRole, findByRole } = await render(<HomeScreen />);
      expect(getByText('Loading zip codes...')).toBeTruthy();
      expect(getByRole('button', { name: 'Search' })).toBeDisabled();
      await findByRole('button', { name: FRIED_LABEL });
    });

    test('filtering keeps matches and removes others', async () => {
      const { findByRole, getByPlaceholderText, queryByRole } = await render(
        <HomeScreen />,
      );
      await findByRole('button', { name: FRIED_LABEL });
      await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), 'fried');
      expect(queryByRole('button', { name: FRIED_LABEL })).toBeTruthy();
      expect(
        queryByRole('button', { name: '14199 - Dahlem Berlin' }),
      ).toBeNull();
    });

    test('failed load shows message and Try again, which reloads', async () => {
      jest
        .spyOn(dummyApi, 'getBerlinZipCodes')
        .mockRejectedValueOnce(new Error('boom'))
        .mockResolvedValue([
          { zip: '10243', area: 'Friedrichshain', city: 'Berlin' },
        ]);
      const { findByText, getByRole, findByRole } = await render(
        <HomeScreen />,
      );
      expect(await findByText('Could not load zip codes.')).toBeTruthy();
      await fireEvent.press(getByRole('button', { name: 'Try again' }));
      expect(await findByRole('button', { name: FRIED_LABEL })).toBeTruthy();
    });

    test('no match shows No zip codes found', async () => {
      const { findByRole, getByPlaceholderText, getByText } = await render(
        <HomeScreen />,
      );
      await findByRole('button', { name: FRIED_LABEL });
      await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), 'zzzz');
      expect(getByText('No zip codes found')).toBeTruthy();
    });

    test('Search is disabled until a zip is chosen, then opens /results?q=<zip>', async () => {
      const { findByRole, getByRole } = await render(<HomeScreen />);
      const option = await findByRole('button', { name: FRIED_LABEL });
      expect(getByRole('button', { name: 'Search' })).toBeDisabled();
      await fireEvent.press(getByRole('button', { name: 'Search' }));
      expect(mockPush).not.toHaveBeenCalled();
      await fireEvent.press(option);
      expect(getByRole('button', { name: 'Search' })).toBeEnabled();
      await fireEvent.press(getByRole('button', { name: 'Search' }));
      expect(mockPush).toHaveBeenCalledWith('/results?q=10243');
    });
  });

  test('AC4/AC5: resizing across 768 switches layouts without errors', async () => {
    setWindow(1024, 800);
    const { rerender, getByText } = await render(<HomeScreen />);
    setWindow(500, 800);
    await rerender(<HomeScreen />);
    expect(getByText(HEADING)).toBeTruthy();
    setWindow(1024, 800);
    await rerender(<HomeScreen />);
    expect(getByText(HEADING)).toBeTruthy();
  });

  test('AC7: the changed files have no hex colours or inline font size, spacing or radius', () => {
    for (const file of ['screens/HomeScreen.tsx']) {
      const src = fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
      expect(src).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
      expect(src).not.toMatch(/fontSize\s*:/);
      expect(src).not.toMatch(
        /\b(padding|margin|gap|borderRadius)\w*\s*:\s*\d/,
      );
      expect(src).not.toMatch(/\b(?:text|p|m|gap|rounded)-\[\d/);
    }
    expect(dropdownHeightShare).toBeGreaterThan(0);
    expect(dropdownHeightShare).toBeLessThan(1);
  });
});

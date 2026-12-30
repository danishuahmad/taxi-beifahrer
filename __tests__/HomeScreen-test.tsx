import { fireEvent, render } from '@testing-library/react-native';
import fs from 'node:fs';
import path from 'node:path';
import * as ReactNative from 'react-native';

import { HomeScreen } from '../screens/HomeScreen';
import * as dummyApi from '../services/dummyApi';
import { colors, gradientColors, wideBreakpoint } from '../theme/theme';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const HEADING = 'Find the most profitable areas for your next fare';
const SUBLINE = 'Taxi Beifahrer shows you where demand is highest, right now.';
const PLACEHOLDER = 'Search a city or area';
const FRIED_LABEL = '10243 - Friedrichshain Berlin';
const LOAD_FAILED = 'Could not load zip codes.';

const source = fs.readFileSync(
  path.resolve(__dirname, '..', 'screens/HomeScreen.tsx'),
  'utf8',
);

type TreeNode = {
  type?: string;
  props?: { colors?: unknown };
  children?: TreeNode[];
};

function setWidth(width: number) {
  jest
    .spyOn(ReactNative.Dimensions, 'get')
    .mockReturnValue({ width, height: 800, scale: 1, fontScale: 1 });
}

afterEach(() => {
  jest.restoreAllMocks();
  mockPush.mockClear();
});

describe('<HomeScreen />', () => {
  test('AC1: the theme exports gradient colours and a 768 breakpoint', () => {
    expect(wideBreakpoint).toBe(768);
    expect(gradientColors.length).toBeGreaterThanOrEqual(2);
    for (const c of gradientColors) {
      expect(c).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  test('AC1: the home screen imports gradient colours and breakpoint from the theme', () => {
    expect(source).toMatch(
      /import \{[^}]*gradientColors[^}]*\} from '..\/theme\/theme'/,
    );
    expect(source).toMatch(
      /import \{[^}]*wideBreakpoint[^}]*\} from '..\/theme\/theme'/,
    );
  });

  test('AC3: the banner has a LinearGradient with the theme colours', async () => {
    setWidth(1000);
    const { toJSON } = await render(<HomeScreen />);
    const findGradient = (node: TreeNode): TreeNode | undefined =>
      node.type?.includes('LinearGradient')
        ? node
        : node.children?.map(findGradient).find(Boolean);
    const gradient = findGradient(toJSON() as unknown as TreeNode);
    expect(gradient?.props?.colors).toEqual(
      gradientColors.map((c) => ReactNative.processColor(c)),
    );
  });

  test('AC4: shows the heading and the sub-line', async () => {
    setWidth(1000);
    const { getByText } = await render(<HomeScreen />);
    expect(getByText(HEADING)).toBeTruthy();
    expect(getByText(SUBLINE)).toBeTruthy();
  });

  test('AC5: has a text input found by placeholder, with an accessibility label', async () => {
    setWidth(1000);
    const { getByPlaceholderText, getByLabelText } = await render(
      <HomeScreen />,
    );
    expect(getByPlaceholderText(PLACEHOLDER)).toBeTruthy();
    expect(getByLabelText(PLACEHOLDER)).toBe(getByPlaceholderText(PLACEHOLDER));
  });

  test('AC6: has a button named Search', async () => {
    setWidth(1000);
    const { getByRole } = await render(<HomeScreen />);
    expect(getByRole('button', { name: 'Search' })).toBeTruthy();
  });

  test('AC7: typing updates the input value', async () => {
    setWidth(1000);
    const { getByPlaceholderText } = await render(<HomeScreen />);
    expect(getByPlaceholderText(PLACEHOLDER).props.value).toBe('');
    await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), 'Berlin');
    expect(getByPlaceholderText(PLACEHOLDER).props.value).toBe('Berlin');
  });

  test('AC7: pressing Search with a chosen zip opens /results?q=<zip>', async () => {
    setWidth(1000);
    const { getByRole, findByRole } = await render(<HomeScreen />);
    await fireEvent.press(await findByRole('button', { name: FRIED_LABEL }));
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/results?q=10243');
  });

  test('AC7: pressing Search with free text typed does not navigate', async () => {
    setWidth(1000);
    const { getByPlaceholderText, getByRole, findByRole } = await render(
      <HomeScreen />,
    );
    await findByRole('button', { name: FRIED_LABEL });
    await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), 'Mitte');
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(mockPush).not.toHaveBeenCalled();
  });

  test('AC7: pressing Search with an empty or whitespace field does not navigate', async () => {
    setWidth(1000);
    const { getByPlaceholderText, getByRole } = await render(<HomeScreen />);
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), '   ');
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(mockPush).not.toHaveBeenCalled();
  });

  test('AC8: pressing Search throws nothing, keeps the text and adds no content', async () => {
    setWidth(1000);
    const { getByPlaceholderText, getByRole, toJSON } = await render(
      <HomeScreen />,
    );
    await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), 'Berlin');
    const before = JSON.stringify(toJSON());
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(getByPlaceholderText(PLACEHOLDER).props.value).toBe('Berlin');
    expect(JSON.stringify(toJSON())).toBe(before);
  });

  test('AC8: pressing Search with an empty input throws nothing', async () => {
    setWidth(1000);
    const { getByRole, getByPlaceholderText } = await render(<HomeScreen />);
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(getByPlaceholderText(PLACEHOLDER).props.value).toBe('');
  });

  describe.each([
    ['AC9', 768, true],
    ['AC9', 1200, true],
    ['AC10', 767, false],
    ['AC10', 375, false],
  ])('%s: width %d', (ac, width, wide) => {
    test(`${ac}: ${wide ? 'row' : 'column'} layout with the hero first`, async () => {
      setWidth(width);
      const { getByTestId, toJSON } = await render(<HomeScreen />);
      const banner = getByTestId('home-banner');
      const style = ReactNative.StyleSheet.flatten(banner.props.style) ?? {};
      const className = String(banner.props.className ?? '');
      const isRow =
        style.flexDirection === 'row' || /\bflex-row\b/.test(className);
      expect(isRow).toBe(wide);
      const isColumn =
        style.flexDirection === 'column' || /\bflex-col\b/.test(className);
      expect(isColumn).toBe(!wide);

      const json = JSON.stringify(toJSON());
      expect(json.indexOf(HEADING)).toBeGreaterThan(-1);
      expect(json.indexOf(HEADING)).toBeLessThan(json.indexOf(PLACEHOLDER));
    });
  });

  test('AC11: home screen files have no hex colours, numeric font sizes or inline spacing', () => {
    expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(source).not.toMatch(/fontSize\s*:/);
    expect(source).not.toMatch(
      /\b(padding|margin|gap|borderRadius)\w*\s*:\s*\d/,
    );
    expect(source).not.toMatch(/\b(?:text|p|m|gap|rounded)-\[\d/);
    expect(source).not.toMatch(/style=\{\{/);
    for (const value of Object.values(colors)) {
      expect(source).not.toContain(value);
    }
  });

  describe('zip dropdown', () => {
    const FRIED = FRIED_LABEL;

    test('AC3: options are labelled <zip> - <area> <city>', async () => {
      setWidth(1000);
      const { findByRole, getAllByRole } = await render(<HomeScreen />);
      expect(await findByRole('button', { name: FRIED })).toBeTruthy();
      const labels = getAllByRole('button')
        .map((b) => String(b.props.accessibilityLabel ?? ''))
        .filter((l) => /^\d{5} - /.test(l));
      expect(labels.length).toBeGreaterThan(100);
      for (const l of labels) expect(l).toMatch(/^\d{5} - .+ Berlin$/);
    });

    test.each(['102', 'fried', 'FRIED', '  fried  '])(
      'AC4: typing "%s" keeps Friedrichshain and removes non-matching options',
      async (typed) => {
        setWidth(1000);
        const { findByRole, getByPlaceholderText, queryByRole } = await render(
          <HomeScreen />,
        );
        await findByRole('button', { name: FRIED });
        await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), typed);
        expect(queryByRole('button', { name: FRIED })).toBeTruthy();
        expect(
          queryByRole('button', { name: '14199 - Dahlem Berlin' }),
        ).toBeNull();
        expect(
          queryByRole('button', { name: '10405 - Prenzlauer Berg Berlin' }),
        ).toBeNull();
      },
    );

    test('AC4: typing a full zip leaves only that zip', async () => {
      setWidth(1000);
      const { findByRole, getByPlaceholderText, queryByRole } = await render(
        <HomeScreen />,
      );
      await findByRole('button', { name: FRIED });
      await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), '10243');
      expect(queryByRole('button', { name: FRIED })).toBeTruthy();
      expect(
        queryByRole('button', { name: '10245 - Friedrichshain Berlin' }),
      ).toBeNull();
    });

    test('AC5: choosing an option fills the field with the label and closes the list', async () => {
      setWidth(1000);
      const { findByRole, getByPlaceholderText, queryByRole } = await render(
        <HomeScreen />,
      );
      await fireEvent.press(await findByRole('button', { name: FRIED }));
      expect(getByPlaceholderText(PLACEHOLDER).props.value).toBe(FRIED);
      expect(queryByRole('button', { name: FRIED })).toBeNull();
      expect(
        queryByRole('button', { name: '10115 - Mitte Berlin' }),
      ).toBeNull();
    });

    test('AC5/AC6: typing after choosing clears the choice and disables Search', async () => {
      setWidth(1000);
      const { findByRole, getByPlaceholderText, getByRole } = await render(
        <HomeScreen />,
      );
      await fireEvent.press(await findByRole('button', { name: FRIED }));
      expect(getByRole('button', { name: 'Search' })).toBeEnabled();
      await fireEvent.changeText(
        getByPlaceholderText(PLACEHOLDER),
        `${FRIED}x`,
      );
      expect(getByRole('button', { name: 'Search' })).toBeDisabled();
      await fireEvent.press(getByRole('button', { name: 'Search' }));
      expect(mockPush).not.toHaveBeenCalled();
    });

    test('AC6/AC11: Search is disabled while loading and the loading text shows', async () => {
      setWidth(1000);
      const { getByRole, getByText, findByRole } = await render(<HomeScreen />);
      expect(getByText('Loading zip codes...')).toBeTruthy();
      expect(getByRole('button', { name: 'Search' })).toBeDisabled();
      await findByRole('button', { name: FRIED });
    });

    test('AC6: Search is disabled with nothing chosen and with typed text, enabled once chosen', async () => {
      setWidth(1000);
      const { findByRole, getByPlaceholderText, getByRole } = await render(
        <HomeScreen />,
      );
      await findByRole('button', { name: FRIED });
      expect(getByRole('button', { name: 'Search' })).toBeDisabled();
      await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), FRIED);
      expect(getByRole('button', { name: 'Search' })).toBeDisabled();
      await fireEvent.press(getByRole('button', { name: FRIED }));
      expect(getByRole('button', { name: 'Search' })).toBeEnabled();
    });

    test('AC6/AC11: after a load failure the message and Try again show and Search is disabled', async () => {
      setWidth(1000);
      jest
        .spyOn(dummyApi, 'getBerlinZipCodes')
        .mockRejectedValue(new Error('boom'));
      const { findByText, getByRole } = await render(<HomeScreen />);
      expect(await findByText(LOAD_FAILED)).toBeTruthy();
      expect(getByRole('button', { name: 'Try again' })).toBeTruthy();
      expect(getByRole('button', { name: 'Search' })).toBeDisabled();
    });

    test('AC11: Try again loads the list again', async () => {
      setWidth(1000);
      const spy = jest
        .spyOn(dummyApi, 'getBerlinZipCodes')
        .mockRejectedValueOnce(new Error('boom'))
        .mockResolvedValue([
          { zip: '10243', area: 'Friedrichshain', city: 'Berlin' },
        ]);
      const { findByText, findByRole, getByRole, queryByText } = await render(
        <HomeScreen />,
      );
      await findByText(LOAD_FAILED);
      await fireEvent.press(getByRole('button', { name: 'Try again' }));
      expect(await findByRole('button', { name: FRIED })).toBeTruthy();
      expect(spy).toHaveBeenCalledTimes(2);
      expect(queryByText(LOAD_FAILED)).toBeNull();
    });

    test('AC11: a reply that arrives after the screen is gone does not break anything', async () => {
      setWidth(1000);
      let resolveFirst: (v: dummyApi.ZipCode[]) => void = () => {};
      jest.spyOn(dummyApi, 'getBerlinZipCodes').mockReturnValue(
        new Promise((resolve) => {
          resolveFirst = resolve;
        }),
      );
      const { unmount } = await render(<HomeScreen />);
      await unmount();
      expect(() => resolveFirst([])).not.toThrow();
    });

    test('AC11: shows No zip codes found when nothing matches and Search stays disabled', async () => {
      setWidth(1000);
      const { findByRole, getByPlaceholderText, getByText, getByRole } =
        await render(<HomeScreen />);
      await findByRole('button', { name: FRIED });
      await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), 'zzzz');
      expect(getByText('No zip codes found')).toBeTruthy();
      expect(getByRole('button', { name: 'Search' })).toBeDisabled();
    });
  });
});

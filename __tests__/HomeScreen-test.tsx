import { fireEvent, render } from '@testing-library/react-native';
import fs from 'node:fs';
import path from 'node:path';
import * as ReactNative from 'react-native';

import { HomeScreen } from '../screens/HomeScreen';
import { colors, gradientColors, wideBreakpoint } from '../theme/theme';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const HEADING = 'Find the most profitable areas for your next fare';
const SUBLINE = 'Taxi Beifahrer shows you where demand is highest, right now.';
const PLACEHOLDER = 'Search a city or area';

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

  test('AC2: pressing Search opens /results with the typed text as q', async () => {
    setWidth(1000);
    const { getByPlaceholderText, getByRole } = await render(<HomeScreen />);
    await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), 'Mitte');
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/results?q=Mitte');
  });

  test('AC2: text with spaces or special characters is URL-encoded', async () => {
    setWidth(1000);
    const { getByPlaceholderText, getByRole } = await render(<HomeScreen />);
    await fireEvent.changeText(
      getByPlaceholderText(PLACEHOLDER),
      'St. Pauli&x',
    );
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(mockPush).toHaveBeenCalledWith('/results?q=St.%20Pauli%26x');
  });

  test('AC2: an empty field opens /results with no query', async () => {
    setWidth(1000);
    const { getByRole } = await render(<HomeScreen />);
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/results');
  });

  test('AC2: a whitespace-only field opens /results with no query', async () => {
    setWidth(1000);
    const { getByPlaceholderText, getByRole } = await render(<HomeScreen />);
    await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), '   ');
    await fireEvent.press(getByRole('button', { name: 'Search' }));
    expect(mockPush).toHaveBeenCalledWith('/results');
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
});

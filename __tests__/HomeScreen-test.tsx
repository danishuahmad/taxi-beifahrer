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
const SUBLINE = 'Next Fare shows you where demand is highest, right now.';
const PLACEHOLDER = 'Search a city or area';
const FRIED_LABEL = '10243 - Friedrichshain Berlin';
const LOAD_FAILED = 'Could not load zip codes.';
const PANEL_ID = 'zip-dropdown-panel';
const WRAPPER_ID = 'zip-search-wrapper';
const NO_MATCH = 'No zip codes found';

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

  test('AC12 (#41): the Privacy policy link opens /privacy', async () => {
    setWidth(1000);
    const { getByRole } = await render(<HomeScreen />);
    await fireEvent.press(getByRole('link', { name: 'Privacy policy' }));
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/privacy');
  });

  test('AC5 (#43): the Impressum link opens /impressum', async () => {
    setWidth(1000);
    const { getByRole } = await render(<HomeScreen />);
    await fireEvent.press(getByRole('link', { name: 'Impressum' }));
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/impressum');
  });

  test('AC5 (#43): the Impressum link sits beside the Privacy policy link', async () => {
    setWidth(1000);
    const { getByRole } = await render(<HomeScreen />);
    const privacy = getByRole('link', { name: 'Privacy policy' });
    const impressum = getByRole('link', { name: 'Impressum' });
    expect(impressum.parent).toBe(privacy.parent);
  });

  test('AC6 (#43): the sub-line says Next Fare and the old name is gone', async () => {
    setWidth(1000);
    const { getByText, queryByText } = await render(<HomeScreen />);
    expect(
      getByText('Next Fare shows you where demand is highest, right now.'),
    ).toBeTruthy();
    expect(queryByText(/Taxi Beifahrer/)).toBeNull();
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

  describe('zip dropdown overlay (#30)', () => {
    type Host = {
      props: { className?: string; testID?: string };
      parent: Host | null;
    };
    const classes = (el: Host) => String(el.props.className ?? '').split(/\s+/);
    const zIndexOf = (el: Host) => {
      const m = /(?:^|\s)z-(\d+)(?:\s|$)/.exec(String(el.props.className));
      return m ? Number(m[1]) : 0;
    };
    const expectOverlay = (panel: Host) => {
      const c = classes(panel);
      expect(c).toContain('absolute');
      expect(c).toContain('top-full');
      expect(c).not.toContain('relative');
    };

    test('AC1: the panel is absolutely positioned below the field in a relative wrapper', async () => {
      setWidth(1000);
      const { getByTestId, findByRole } = await render(<HomeScreen />);
      await findByRole('button', { name: FRIED_LABEL });
      const panel = getByTestId(PANEL_ID) as unknown as Host;
      expectOverlay(panel);
      expect(panel.parent).toBe(getByTestId(WRAPPER_ID));
      expect(classes(getByTestId(WRAPPER_ID) as unknown as Host)).toContain(
        'relative',
      );
    });

    const cardHost = (el: Host) => {
      let n: Host | null = el;
      while (n && !classes(n).includes('rounded-3xl')) n = n.parent;
      return n as Host;
    };
    const childOfCard = (el: Host, card: Host) => {
      let n: Host = el;
      while (n.parent && n.parent !== card) n = n.parent;
      return n;
    };

    test('AC2: the search field and Search button are Card siblings with no panel between them', async () => {
      setWidth(1000);
      const { getByTestId, getByRole, findByRole } = await render(
        <HomeScreen />,
      );
      await findByRole('button', { name: FRIED_LABEL });
      const wrapper = getByTestId(WRAPPER_ID) as unknown as Host;
      const panel = getByTestId(PANEL_ID) as unknown as Host;
      const button = getByRole('button', { name: 'Search' }) as unknown as Host;
      const card = cardHost(wrapper);
      expect(card).toBeTruthy();
      const wrapperSlot = childOfCard(wrapper, card);
      expect(childOfCard(button, card)).not.toBe(wrapperSlot);
      expect(childOfCard(panel, card)).toBe(wrapperSlot);
      expect(panel.parent).toBe(wrapper);
    });

    test('AC2: the Card structure is the same when the list is open and closed', async () => {
      setWidth(1000);
      const { getByTestId, getByRole, findByRole } = await render(
        <HomeScreen />,
      );
      const option = await findByRole('button', { name: FRIED_LABEL });
      const shape = () => {
        const wrapper = getByTestId(WRAPPER_ID) as unknown as Host;
        const card = cardHost(wrapper);
        const button = getByRole('button', {
          name: 'Search',
        }) as unknown as Host;
        return [
          cardHost(button) === card,
          childOfCard(wrapper, card) !== childOfCard(button, card),
        ];
      };
      const open = shape();
      await fireEvent.press(option);
      expect(shape()).toEqual(open);
    });

    test('AC3: wrapper stays and the panel stays absolute from many options to few, none, and back', async () => {
      setWidth(1000);
      const { getByTestId, findByRole, getByPlaceholderText, getByText } =
        await render(<HomeScreen />);
      await findByRole('button', { name: FRIED_LABEL });
      const wrapper = getByTestId(WRAPPER_ID);
      const wrapperClass = String(wrapper.props.className);
      const input = getByPlaceholderText(PLACEHOLDER);
      for (const typed of ['', '102', 'zzzz', '']) {
        await fireEvent.changeText(input, typed);
        expect(getByTestId(WRAPPER_ID)).toBe(wrapper);
        expect(String(wrapper.props.className)).toBe(wrapperClass);
        expectOverlay(getByTestId(PANEL_ID) as unknown as Host);
        if (typed === 'zzzz') expect(getByText(NO_MATCH)).toBeTruthy();
      }
    });

    test('AC4: loading shows in the overlay panel', async () => {
      setWidth(1000);
      const { getByTestId, getByText, findByRole } = await render(
        <HomeScreen />,
      );
      const text = getByText('Loading zip codes...') as unknown as Host;
      const panel = getByTestId(PANEL_ID) as unknown as Host;
      let n: Host | null = text;
      while (n && n !== panel) n = n.parent;
      expect(n).toBe(panel);
      expectOverlay(panel);
      await findByRole('button', { name: FRIED_LABEL });
    });

    test('AC4: failed load and Try again show in the overlay panel', async () => {
      setWidth(1000);
      jest
        .spyOn(dummyApi, 'getBerlinZipCodes')
        .mockRejectedValue(new Error('boom'));
      const { getByTestId, findByText, getByRole } = await render(
        <HomeScreen />,
      );
      const msg = (await findByText(LOAD_FAILED)) as unknown as Host;
      const panel = getByTestId(PANEL_ID) as unknown as Host;
      for (const start of [
        msg,
        getByRole('button', { name: 'Try again' }) as unknown as Host,
      ]) {
        let n: Host | null = start;
        while (n && n !== panel) n = n.parent;
        expect(n).toBe(panel);
      }
      expectOverlay(panel);
    });

    test('AC4: empty result shows No zip codes found in the overlay panel', async () => {
      setWidth(1000);
      const { getByTestId, findByRole, getByPlaceholderText, getByText } =
        await render(<HomeScreen />);
      await findByRole('button', { name: FRIED_LABEL });
      await fireEvent.changeText(getByPlaceholderText(PLACEHOLDER), 'zzzz');
      const panel = getByTestId(PANEL_ID) as unknown as Host;
      let n: Host | null = getByText(NO_MATCH) as unknown as Host;
      while (n && n !== panel) n = n.parent;
      expect(n).toBe(panel);
      expectOverlay(panel);
    });

    test('AC5: the panel stacks above the wrapper, Card, banner and Search button; nothing clips it', async () => {
      setWidth(1000);
      const { getByTestId, findByRole } = await render(<HomeScreen />);
      await findByRole('button', { name: FRIED_LABEL });
      const panel = getByTestId(PANEL_ID) as unknown as Host;
      const wrapper = getByTestId(WRAPPER_ID) as unknown as Host;
      expect(zIndexOf(panel)).toBeGreaterThan(zIndexOf(wrapper));
      expect(zIndexOf(panel)).toBeGreaterThan(0);
      // The wrapper is later in the stacking order than the Search button (no z-index).
      const searchButton = (await findByRole('button', {
        name: 'Search',
      })) as unknown as Host;
      expect(zIndexOf(wrapper)).toBeGreaterThan(zIndexOf(searchButton));
      // The Card (wrapper's parent) and the banner stack above later siblings.
      const card = wrapper.parent as Host;
      expect(zIndexOf(card)).toBeGreaterThan(0);
      // No ancestor of the panel clips it.
      for (let n: Host | null = panel; n; n = n.parent) {
        expect(classes(n)).not.toContain('overflow-hidden');
        const style = ReactNative.StyleSheet.flatten(
          (n.props as { style?: unknown }).style as never,
        ) as { overflow?: string } | undefined;
        expect(style?.overflow).not.toBe('hidden');
      }
    });

    test('AC5: the Skyline is not given a stacking order above the panel', () => {
      expect(source).not.toMatch(/<Skyline[^>]*z-/);
    });

    test('AC6: options are pressable inside the overlay; choosing fills the field and closes the list', async () => {
      setWidth(1000);
      const { getByTestId, findByRole, getByPlaceholderText, queryByTestId } =
        await render(<HomeScreen />);
      const option = await findByRole('button', { name: FRIED_LABEL });
      let n: Host | null = option as unknown as Host;
      const panel = getByTestId(PANEL_ID) as unknown as Host;
      while (n && n !== panel) n = n.parent;
      expect(n).toBe(panel);
      await fireEvent.press(option);
      expect(getByPlaceholderText(PLACEHOLDER).props.value).toBe(FRIED_LABEL);
      expect(queryByTestId(PANEL_ID)).toBeNull();
    });

    test('AC6: Search opens /results?q=<zip> after choosing', async () => {
      setWidth(1000);
      const { getByRole, findByRole } = await render(<HomeScreen />);
      await fireEvent.press(await findByRole('button', { name: FRIED_LABEL }));
      await fireEvent.press(getByRole('button', { name: 'Search' }));
      expect(mockPush).toHaveBeenCalledWith('/results?q=10243');
    });

    test('AC8: the source adds no hex colours or inline font size, spacing or radius', () => {
      expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
      expect(source).not.toMatch(/fontSize\s*:/);
      expect(source).not.toMatch(
        /\b(padding|margin|gap|borderRadius)\w*\s*:\s*\d/,
      );
    });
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
      expect(getByText(NO_MATCH)).toBeTruthy();
      expect(getByRole('button', { name: 'Search' })).toBeDisabled();
    });
  });
});

import fs from 'node:fs';
import path from 'node:path';

import { render } from '@testing-library/react-native';
import { processColor } from 'react-native';

import { BerlinMap } from '../components/BerlinMap';
import { colors } from '../theme/theme';

const mockDraw = { fail: false };
jest.mock('react-native-svg', () => {
  const actual = jest.requireActual('react-native-svg');
  const { Polygon: RealPolygon } = actual;
  return {
    __esModule: true,
    ...actual,
    default: actual.default,
    Polygon: (props: object) => {
      if (mockDraw.fail) throw new Error('draw failed');
      return jest.requireActual('react').createElement(RealPolygon, props);
    },
  };
});

afterEach(() => {
  mockDraw.fail = false;
  jest.restoreAllMocks();
});

const source = fs.readFileSync(
  path.resolve(__dirname, '..', 'components/BerlinMap.tsx'),
  'utf8',
);

// A filled zip has a processed colour as its fill; an unfilled one has none.
function fillOf(node: { props: Record<string, unknown> }): number | null {
  const fill = node.props.fill as { payload?: number } | null | undefined;
  return fill?.payload ?? null;
}

describe('<BerlinMap />', () => {
  test('AC7: shows the Berlin map and a legend naming the three levels', async () => {
    const { getByLabelText, getByText } = await render(
      <BerlinMap levels={{}} />,
    );
    expect(getByLabelText('Map of Berlin')).toBeTruthy();
    expect(getByText('Quiet')).toBeTruthy();
    expect(getByText('Busy')).toBeTruthy();
    expect(getByText('Very Busy')).toBeTruthy();
  });

  test('AC7: each selected zip is filled with the theme colour of its level', async () => {
    const { getByTestId } = await render(
      <BerlinMap
        levels={{ '10557': 'quiet', '10117': 'busy', '10405': 'veryBusy' }}
      />,
    );
    expect(fillOf(getByTestId('zip-10557'))).toBe(processColor(colors.success));
    expect(fillOf(getByTestId('zip-10117'))).toBe(processColor(colors.warning));
    expect(fillOf(getByTestId('zip-10405'))).toBe(processColor(colors.error));
  });

  test('AC7: zips without a level are left unfilled', async () => {
    const { getByTestId } = await render(
      <BerlinMap levels={{ '10557': 'veryBusy' }} />,
    );
    expect(fillOf(getByTestId('zip-10117'))).toBeNull();
    expect(fillOf(getByTestId('zip-10557'))).toBe(processColor(colors.error));
  });

  test('AC12: with no levels, no zip is coloured', async () => {
    const { getByTestId } = await render(<BerlinMap levels={{}} />);
    for (const zip of ['10557', '10117', '10405', '10243', '12043']) {
      expect(fillOf(getByTestId(`zip-${zip}`))).toBeNull();
    }
  });

  test('AC8: the map has no press handlers', async () => {
    const { getByTestId } = await render(
      <BerlinMap levels={{ '10557': 'busy' }} />,
    );
    expect(Object.keys(getByTestId('berlin-map').props).join()).not.toMatch(
      /onPress|onTouch|onResponder/,
    );
    expect(getByTestId('zip-10557').props.onPress).toBeUndefined();
    expect(source).not.toMatch(
      /onPress|Pressable|onTouch|PanResponder|onResponder|ScrollView/,
    );
  });

  test('AC13: if drawing fails, a notice replaces the map', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockDraw.fail = true;
    const { getByText, queryByLabelText } = await render(
      <BerlinMap levels={{ '10557': 'busy' }} />,
    );
    expect(getByText('The map could not be shown.')).toBeTruthy();
    expect(queryByLabelText('Map of Berlin')).toBeNull();
  });

  test('AC15: no hex colours or inline font size, spacing or radius values', () => {
    expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(source).not.toMatch(/fontSize\s*:/);
    expect(source).not.toMatch(
      /\b(padding|margin|gap|borderRadius)\w*\s*:\s*\d/,
    );
    expect(source).not.toMatch(/\b(?:text|p|m|gap|rounded)-\[\d/);
  });
});

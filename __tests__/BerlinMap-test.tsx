import fs from 'node:fs';
import path from 'node:path';

import { render, screen } from '@testing-library/react-native';
import { processColor } from 'react-native';

import { BerlinMap } from '../components/BerlinMap';
import { colors } from '../theme/theme';

const MAP_LABEL = 'Map of Berlin';
const mockDraw = { fail: false };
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

afterEach(() => {
  mockDraw.fail = false;
  jest.restoreAllMocks();
});

const source = fs.readFileSync(
  path.resolve(__dirname, '..', 'components/BerlinMap.tsx'),
  'utf8',
);

const NAMES = [
  'Hauptbahnhof',
  'Mitte',
  'Prenzlauer Berg',
  'Friedrichshain',
  'Kreuzberg',
  'Charlottenburg',
  'Schöneberg',
  'Neukölln',
];
const quiet = { zip: '10557', events: 1, busyness: 'quiet' } as const;
const busy = { zip: '10117', events: 4, busyness: 'busy' } as const;
const veryBusy = { zip: '10405', events: 7, busyness: 'veryBusy' } as const;

function pinFill(zip: string) {
  return screen.getByTestId(`pin-body-${zip}`).props.fill.payload;
}

describe('<BerlinMap />', () => {
  test('shows the map, a legend with the three levels and the map credit', async () => {
    await render(<BerlinMap pins={[]} />);
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
    for (const text of ['Quiet', 'Busy', 'Very busy', '© OpenStreetMap']) {
      expect(screen.getByText(text)).toBeTruthy();
    }
  });

  test('each pin has the colour of its level and its number of events', async () => {
    await render(<BerlinMap pins={[quiet, busy, veryBusy]} />);
    expect(pinFill('10557')).toBe(processColor(colors.surface));
    expect(pinFill('10117')).toBe(processColor(colors.primary));
    expect(pinFill('10405')).toBe(processColor(colors.asphalt));
    const json = JSON.stringify(screen.toJSON());
    for (const pin of [quiet, busy, veryBusy]) {
      expect(json).toContain(`"content":"${pin.events}"`);
    }
  });

  test('every area is named, but only the given ones get a pin', async () => {
    await render(<BerlinMap pins={[busy]} />);
    const json = JSON.stringify(screen.toJSON());
    for (const name of NAMES) expect(json).toContain(name);
    expect(screen.getAllByTestId(/^pin-\d+$/)).toHaveLength(1);
    expect(screen.getByTestId('pin-10117')).toBeTruthy();
  });

  test('AC8: the map has no press handlers', () => {
    expect(source).not.toMatch(
      /onPress|Pressable|onTouch|PanResponder|onResponder|ScrollView/,
    );
  });

  test('AC13: if drawing fails, a notice replaces the map', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockDraw.fail = true;
    const { getByText, queryByLabelText } = await render(
      <BerlinMap pins={[busy]} />,
    );
    expect(getByText('The map could not be shown.')).toBeTruthy();
    expect(queryByLabelText(MAP_LABEL)).toBeNull();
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

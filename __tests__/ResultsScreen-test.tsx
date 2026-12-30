import fs from 'node:fs';
import path from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { ResultsScreen } from '../screens/ResultsScreen';
import { getBerlinRows } from '../services/dummyApi';
import { colors } from '../theme/theme';

const mockParams: { q?: string | string[] } = {};
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockParams,
}));
jest.mock('../services/dummyApi', () => ({ getBerlinRows: jest.fn() }));

const HAUPTBAHNHOF = 'Berlin Hauptbahnhof';
const MAP_LABEL = 'Map of Berlin';
const LOADING = 'Loading areas...';

const mockGet = jest.mocked(getBerlinRows);

const source = fs.readFileSync(
  path.resolve(__dirname, '..', 'screens/ResultsScreen.tsx'),
  'utf8',
);

function setWidth(width: number) {
  jest
    .spyOn(ReactNative.Dimensions, 'get')
    .mockReturnValue({ width, height: 800, scale: 1, fontScale: 1 });
}

// A filled zip has a processed colour as its fill; an unfilled one has none.
function fillOf(zip: string): number | null {
  const fill = screen.getByTestId(`zip-${zip}`).props.fill as
    { payload?: number } | null | undefined;
  return fill?.payload ?? null;
}

function fixedRows(query?: string) {
  const term = (query ?? '').trim().toLowerCase();
  const rows = [10, 11, 12, 13, 14, 15, 16].flatMap((slot) => [
    {
      slot,
      area: HAUPTBAHNHOF,
      city: 'Berlin',
      zip: '10557',
      events: 1,
      busyness: 'quiet' as const,
    },
    {
      slot,
      area: 'Mitte',
      city: 'Berlin',
      zip: '10117',
      events: slot === 10 ? 6 : 3,
      busyness: slot === 10 ? ('veryBusy' as const) : ('busy' as const),
    },
  ]);
  return rows.filter(
    (r) =>
      term === '' ||
      r.area.toLowerCase().includes(term) ||
      r.city.toLowerCase().includes(term),
  );
}

beforeEach(() => {
  delete mockParams.q;
  jest.spyOn(Date.prototype, 'getHours').mockReturnValue(10);
  mockGet.mockImplementation((q) => Promise.resolve(fixedRows(q)));
  setWidth(1000);
});

afterEach(() => {
  jest.restoreAllMocks();
  mockGet.mockReset();
});

describe('<ResultsScreen />', () => {
  test('AC1: renders the results screen with its heading', async () => {
    await render(<ResultsScreen />);
    expect(
      await screen.findByRole('header', { name: 'Busy areas in Berlin' }),
    ).toBeTruthy();
    expect(await screen.findAllByText(HAUPTBAHNHOF)).not.toHaveLength(0);
  });

  test('AC3: at width 768 or more the map is left of the list in a row', async () => {
    for (const width of [768, 1200]) {
      setWidth(width);
      const { unmount } = await render(<ResultsScreen />);
      await screen.findAllByText('Mitte');
      const layout = screen.getByTestId('results-layout');
      expect(String(layout.props.className)).toMatch(/\bflex-row\b/);
      expect(String(layout.props.className)).not.toMatch(/\bflex-col\b/);
      const json = JSON.stringify(screen.toJSON());
      expect(json.indexOf(MAP_LABEL)).toBeGreaterThan(-1);
      expect(json.indexOf(MAP_LABEL)).toBeLessThan(
        json.indexOf('Events Nearby'),
      );
      await unmount();
    }
  });

  test('AC4: below 768 the map and the list are stacked, map on top', async () => {
    for (const width of [767, 375]) {
      setWidth(width);
      const { unmount } = await render(<ResultsScreen />);
      await screen.findAllByText('Mitte');
      const layout = screen.getByTestId('results-layout');
      expect(String(layout.props.className)).toMatch(/\bflex-col\b/);
      expect(String(layout.props.className)).not.toMatch(/\bflex-row\b/);
      const json = JSON.stringify(screen.toJSON());
      expect(json.indexOf(MAP_LABEL)).toBeLessThan(
        json.indexOf('Events Nearby'),
      );
      await unmount();
    }
  });

  test('AC6: the list starts at the current hour and shows 6 slots', async () => {
    await render(<ResultsScreen />);
    await screen.findAllByText('Mitte');
    expect(screen.getAllByText(/Events Nearby/)).toHaveLength(12);
    expect(screen.getAllByText('10:00 - 11:00').length).toBeGreaterThan(0);
    expect(screen.getAllByText('15:00 - 16:00').length).toBeGreaterThan(0);
    expect(screen.queryByText('16:00 - 17:00')).toBeNull();
  });

  test('AC7: the map colours zips by their busyness in the first listed slot', async () => {
    await render(<ResultsScreen />);
    await screen.findAllByText('Mitte');
    // Mitte is Very Busy in the first slot, Hauptbahnhof is Quiet. Later
    // slots differ (Mitte is Busy), so only the first slot gives these colours.
    expect(fillOf('10117')).toBe(ReactNative.processColor(colors.error));
    expect(fillOf('10557')).toBe(ReactNative.processColor(colors.success));
    expect(fillOf('10405')).toBeNull();
  });

  test('AC9: a query keeps only matching areas, ignoring case', async () => {
    mockParams.q = 'MITTE';
    await render(<ResultsScreen />);
    await screen.findAllByText('Mitte');
    expect(mockGet).toHaveBeenCalledWith('MITTE');
    expect(screen.queryByText(HAUPTBAHNHOF)).toBeNull();
  });

  test('AC9: a city query keeps all areas of that city', async () => {
    mockParams.q = 'berlin';
    await render(<ResultsScreen />);
    expect(await screen.findAllByText(HAUPTBAHNHOF)).not.toHaveLength(0);
    expect(screen.getAllByText('Mitte').length).toBeGreaterThan(0);
  });

  test.each([undefined, '', '   '])(
    'AC9: query %p lists all areas',
    async (q) => {
      mockParams.q = q;
      await render(<ResultsScreen />);
      expect(await screen.findAllByText('Mitte')).not.toHaveLength(0);
      expect(screen.getAllByText(HAUPTBAHNHOF).length).toBeGreaterThan(0);
    },
  );

  test('AC10: while loading, a loading state is shown instead of the list and map', async () => {
    mockGet.mockImplementation(() => new Promise(() => {}));
    await render(<ResultsScreen />);
    expect(screen.getByText(LOADING)).toBeTruthy();
    expect(screen.queryByText(/Events Nearby/)).toBeNull();
    expect(screen.queryByLabelText(MAP_LABEL)).toBeNull();
  });

  test('AC10: the loading state goes away once the data is there', async () => {
    let release: () => void = () => {};
    mockGet.mockImplementation(
      (q) =>
        new Promise((resolve) => {
          release = () => resolve(fixedRows(q));
        }),
    );
    await render(<ResultsScreen />);
    expect(screen.getByText(LOADING)).toBeTruthy();
    await act(async () => release());
    await screen.findAllByText('Mitte');
    expect(screen.queryByText(LOADING)).toBeNull();
  });

  test('AC11: a failed load shows an error and "Try again", and no map', async () => {
    mockGet.mockRejectedValue(new Error('network'));
    await render(<ResultsScreen />);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
    expect(screen.queryByLabelText(MAP_LABEL)).toBeNull();
    expect(screen.queryByTestId('berlin-map')).toBeNull();
    expect(screen.queryByText(/Events Nearby/)).toBeNull();
  });

  test('AC11: pressing "Try again" loads the data again', async () => {
    mockGet.mockRejectedValueOnce(new Error('network'));
    await render(<ResultsScreen />);
    const button = await screen.findByRole('button', { name: 'Try again' });
    expect(mockGet).toHaveBeenCalledTimes(1);
    await fireEvent.press(button);
    expect(await screen.findAllByText('Mitte')).not.toHaveLength(0);
    expect(mockGet).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
  });

  test('AC11: the error can happen again after a retry', async () => {
    mockGet.mockRejectedValue(new Error('network'));
    await render(<ResultsScreen />);
    await fireEvent.press(
      await screen.findByRole('button', { name: 'Try again' }),
    );
    expect(
      await screen.findByRole('button', { name: 'Try again' }),
    ).toBeTruthy();
    expect(mockGet).toHaveBeenCalledTimes(2);
  });

  test('AC12: no match shows "No areas found" and an uncoloured map', async () => {
    mockParams.q = 'zzzz-nothing';
    await render(<ResultsScreen />);
    expect(await screen.findByText('No areas found')).toBeTruthy();
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
    for (const zip of ['10557', '10117', '10405', '10243', '10585']) {
      expect(fillOf(zip)).toBeNull();
    }
    expect(screen.queryByText(/Events Nearby/)).toBeNull();
  });

  test('AC15: no hex colours or inline font size, spacing or radius values', () => {
    expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(source).not.toMatch(/fontSize\s*:/);
    expect(source).not.toMatch(
      /\b(padding|margin|gap|borderRadius)\w*\s*:\s*\d/,
    );
    expect(source).not.toMatch(/\b(?:text|p|m|gap|rounded)-\[\d/);
    expect(source).not.toMatch(/style=\{\{/);
  });
});

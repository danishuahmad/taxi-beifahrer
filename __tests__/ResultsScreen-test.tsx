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

import { ResultsScreen } from '../screens/ResultsScreen';
import { getBerlinRows, getBerlinZipCodes } from '../services/dummyApi';

const mockParams: { q?: string | string[] } = {};
const mockRouter = {
  back: jest.fn(),
  replace: jest.fn(),
  setParams: jest.fn(),
  canGoBack: jest.fn(),
};
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => mockParams,
}));
jest.mock('../services/dummyApi', () => ({
  getBerlinRows: jest.fn(),
  getBerlinZipCodes: jest.fn(),
}));

const HAUPTBAHNHOF = 'Berlin Hauptbahnhof';
const MAP_LABEL = 'Map of Berlin';
const BEST_PICK = 'Best pick';
const LIST_TITLE = 'Busiest first';
const LOADING = 'Loading areas...';
const TAXI_ID = 'driving-taxi';
const STRIP_ID = 'driving-taxi-strip';

const mockGet = jest.mocked(getBerlinRows);
const mockZips = jest.mocked(getBerlinZipCodes);

const source = fs.readFileSync(
  path.resolve(__dirname, '..', 'screens/ResultsScreen.tsx'),
  'utf8',
);

function setWidth(width: number) {
  jest
    .spyOn(ReactNative.Dimensions, 'get')
    .mockReturnValue({ width, height: 800, scale: 1, fontScale: 1 });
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
  mockZips.mockImplementation(() =>
    Promise.resolve([
      { zip: '13581', area: 'Spandau', city: 'Berlin' },
      { zip: '13583', area: 'Spandau', city: 'Berlin' },
      { zip: '14129', area: 'Nikolassee', city: 'Berlin' },
    ]),
  );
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
      expect(json.indexOf(MAP_LABEL)).toBeLessThan(json.indexOf(LIST_TITLE));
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
      expect(json.indexOf(MAP_LABEL)).toBeLessThan(json.indexOf(LIST_TITLE));
      await unmount();
    }
  });

  test('lists the areas of the current hour once, with the best pick', async () => {
    await render(<ResultsScreen />);
    expect(await screen.findByText('10:00 to 11:00')).toBeTruthy();
    expect(screen.getByText(BEST_PICK)).toBeTruthy();
    expect(screen.getByText('6 events, 10117')).toBeTruthy();
    expect(screen.getByText('1 event, 10557')).toBeTruthy();
    expect(screen.getAllByTestId(/^pin-\d+$/)).toHaveLength(2);
  });

  test('choosing another hour shows the areas of that hour', async () => {
    await render(<ResultsScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: '11:00' }));
    expect(screen.getByText('11:00 to 12:00')).toBeTruthy();
    expect(screen.getByText('3 events, 10117')).toBeTruthy();
    expect(screen.queryByText('6 events, 10117')).toBeNull();
  });

  test('a single area shows its next hours and the best one', async () => {
    mockParams.q = 'mitte';
    await render(<ResultsScreen />);
    expect(await screen.findByRole('header', { name: 'Mitte' })).toBeTruthy();
    expect(screen.getByText('10117 Berlin. Very busy now.')).toBeTruthy();
    expect(screen.getByText('Be there at')).toBeTruthy();
    expect(screen.getByText('10:00')).toBeTruthy();
    expect(screen.getByText('15:00 to 16:00')).toBeTruthy();
    expect(screen.getAllByTestId(/^pin-\d+$/)).toHaveLength(1);
  });

  test('a new query shows the loading state, not the old areas', async () => {
    const { rerender } = await render(<ResultsScreen />);
    await screen.findByText(BEST_PICK);
    mockGet.mockImplementation(() => new Promise(() => {}));
    mockParams.q = 'mitte';
    await rerender(<ResultsScreen />);
    expect(screen.getByText(LOADING)).toBeTruthy();
    expect(screen.queryByText(BEST_PICK)).toBeNull();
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
    expect(screen.queryByText(LIST_TITLE)).toBeNull();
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

  describe('loading animation', () => {
    const HIDDEN = { includeHiddenElements: true };
    const never = () => new Promise<never>(() => {});

    test('AC1: loading shows the driving taxi, text and progressbar, no spinner', async () => {
      mockGet.mockImplementation(never);
      await render(<ResultsScreen />);
      expect(screen.getByText(LOADING)).toBeTruthy();
      expect(screen.getByRole('progressbar')).toBeTruthy();
      expect(screen.getByTestId(TAXI_ID, HIDDEN)).toBeTruthy();
      expect(JSON.stringify(screen.toJSON())).not.toContain(
        'ActivityIndicator',
      );
    });

    test('AC2: loading shows the skyline with only the one driving taxi', async () => {
      mockGet.mockImplementation(never);
      await render(<ResultsScreen />);
      expect(screen.getByTestId('skyline', HIDDEN)).toBeTruthy();
      const skyline = screen.getByTestId('skyline', HIDDEN);
      const strip = screen.getByTestId(STRIP_ID, HIDDEN);
      expect(within(skyline).queryAllByText('TAXI', HIDDEN)).toHaveLength(0);
      expect(within(strip).getAllByText('TAXI', HIDDEN)).toHaveLength(1);
    });

    test('AC3: only the small strip is animated', async () => {
      mockGet.mockImplementation(never);
      await render(<ResultsScreen />);
      expect(screen.getByTestId(STRIP_ID, HIDDEN)).toBeTruthy();
      expect(screen.getAllByTestId(TAXI_ID, HIDDEN)).toHaveLength(1);
      expect(screen.getAllByTestId('taxi-wheel', HIDDEN)).toHaveLength(2);
    });

    test('AC7: data replaces the animation and skyline with the results', async () => {
      let release: () => void = () => {};
      mockGet.mockImplementation(
        (q) =>
          new Promise((resolve) => {
            release = () => resolve(fixedRows(q));
          }),
      );
      await render(<ResultsScreen />);
      expect(screen.getByTestId(TAXI_ID, HIDDEN)).toBeTruthy();
      await act(async () => release());
      await screen.findByText(BEST_PICK);
      expect(screen.queryByTestId(TAXI_ID, HIDDEN)).toBeNull();
      expect(screen.queryByTestId('skyline', HIDDEN)).toBeNull();
      expect(screen.queryByRole('progressbar')).toBeNull();
    });

    test('AC7: a failure shows the error, then Try again shows the animation again', async () => {
      mockGet.mockRejectedValueOnce(new Error('network'));
      await render(<ResultsScreen />);
      expect(await screen.findByText('Could not load the areas.')).toBeTruthy();
      expect(screen.queryByTestId(TAXI_ID, HIDDEN)).toBeNull();
      mockGet.mockImplementation(never);
      await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
      expect(screen.getByText(LOADING)).toBeTruthy();
      expect(screen.getByTestId(TAXI_ID, HIDDEN)).toBeTruthy();
      expect(screen.queryByText('Could not load the areas.')).toBeNull();
    });

    test('AC9: ResultsScreen.tsx has no hex colours or inline font sizes', () => {
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(source).not.toMatch(/fontSize/);
    });
  });

  test('AC11: a failed load shows an error and "Try again", and no map', async () => {
    mockGet.mockRejectedValue(new Error('network'));
    await render(<ResultsScreen />);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
    expect(screen.queryByLabelText(MAP_LABEL)).toBeNull();
    expect(screen.queryByTestId('berlin-map')).toBeNull();
    expect(screen.queryByText(LIST_TITLE)).toBeNull();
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

  test('AC12: no match shows "No areas found" and a map without pins', async () => {
    mockParams.q = 'zzzz-nothing';
    await render(<ResultsScreen />);
    expect(await screen.findByText('No areas found')).toBeTruthy();
    expect(screen.getByLabelText(MAP_LABEL)).toBeTruthy();
    expect(screen.queryAllByTestId(/^pin-/)).toHaveLength(0);
    expect(screen.queryByText(LIST_TITLE)).toBeNull();
  });

  test('no match names the search and offers all areas again', async () => {
    mockParams.q = 'zzzz-nothing';
    await render(<ResultsScreen />);
    expect(
      await screen.findByText('Nothing matches "zzzz-nothing".'),
    ).toBeTruthy();
    expect(screen.getByText('Not enough information')).toBeTruthy();
    expect(screen.queryByText(BEST_PICK)).toBeNull();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Show all areas' }),
    );
    expect(mockRouter.setParams).toHaveBeenCalledWith({ q: undefined });
  });

  test.each([
    ['14129', 'Nikolassee', '14129 Berlin', '14129 Nikolassee'],
    ['spandau', 'Spandau', 'Berlin', 'Spandau'],
    ['1', 'Busy areas in Berlin', 'Areas for "1"', 'these areas'],
  ])(
    'a real area without data says so (search: %s)',
    async (query, title, line, name) => {
      mockParams.q = query;
      mockGet.mockResolvedValue([]);
      await render(<ResultsScreen />);
      expect(await screen.findByText('No data found')).toBeTruthy();
      expect(screen.getByRole('header', { name: title })).toBeTruthy();
      expect(screen.getByText(line)).toBeTruthy();
      expect(
        screen.getByText(`We don't have data for ${name} yet.`),
      ).toBeTruthy();
      expect(screen.queryByText('No areas found')).toBeNull();
      expect(screen.queryByText(/Nothing matches/)).toBeNull();
      expect(screen.queryByText(BEST_PICK)).toBeNull();
    },
  );

  test('if the zip codes fail to load, it offers to try again', async () => {
    mockParams.q = '14129';
    mockZips.mockRejectedValue(new Error('network'));
    await render(<ResultsScreen />);
    expect(
      await screen.findByRole('button', { name: 'Try again' }),
    ).toBeTruthy();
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

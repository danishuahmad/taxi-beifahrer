import fs from 'node:fs';
import path from 'node:path';

import { fireEvent, screen } from '@testing-library/react-native';
import { useFonts } from 'expo-font';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '../app/_layout';
import Index from '../app/index';
import Results from '../app/results';

jest.mock('../global.css', () => ({}));
jest.mock('expo-font', () => ({ useFonts: jest.fn() }));
const mockUseFonts = jest.mocked(useFonts);

const routes = { _layout: RootLayout, index: Index, results: Results };
const HOME_HEADING = 'Find the most profitable areas for your next fare';
const RESULTS_HEADING = 'Busy areas in Berlin';
const PLACEHOLDER = 'Search a city or area';

beforeEach(() => mockUseFonts.mockReturnValue([true, null]));

describe('app/results.tsx', () => {
  test('AC1: opening /results renders the results screen', async () => {
    await renderRouter(routes, { initialUrl: '/results' });
    expect(
      await screen.findByRole('header', { name: RESULTS_HEADING }),
    ).toBeTruthy();
    expect(screen.queryByText(HOME_HEADING)).toBeNull();
    expect(screen).toHavePathname('/results');
  });

  test('AC1: / still renders the home page', async () => {
    await renderRouter(routes, { initialUrl: '/' });
    expect(screen.getByText(HOME_HEADING)).toBeTruthy();
    expect(screen.queryByText(RESULTS_HEADING)).toBeNull();
  });

  test('AC2: typing text and pressing Search opens /results with q', async () => {
    await renderRouter(routes, { initialUrl: '/' });
    await fireEvent.changeText(
      screen.getByPlaceholderText(PLACEHOLDER),
      'schöneberg',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Search' }));
    expect(
      await screen.findByRole('header', { name: 'Schöneberg' }),
    ).toBeTruthy();
    expect(screen).toHavePathname('/results');
    expect(screen).toHaveSearchParams({ q: 'schöneberg' });
  });

  test('a new search on the results page replaces the old one', async () => {
    await renderRouter(routes, { initialUrl: '/results?q=mitte' });
    await screen.findByRole('header', { name: 'Mitte' });
    const field = screen.getByLabelText(PLACEHOLDER);
    await fireEvent.changeText(field, 'Neukölln');
    await fireEvent(field, 'submitEditing');
    expect(
      await screen.findByRole('header', { name: 'Neukölln' }),
    ).toBeTruthy();
    expect(screen).toHaveSearchParams({ q: 'Neukölln' });
    expect(screen.queryByRole('header', { name: 'Mitte' })).toBeNull();
  });

  test('back leads home, also when the results page was opened directly', async () => {
    await renderRouter(routes, { initialUrl: '/results' });
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByText(HOME_HEADING)).toBeTruthy();
    expect(screen).toHavePathname('/');
  });

  test('AC2: an empty field opens /results with no query and all areas', async () => {
    await renderRouter(routes, { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: 'Search' }));
    expect(
      await screen.findByRole('header', { name: RESULTS_HEADING }),
    ).toBeTruthy();
    expect(screen).toHavePathname('/results');
    expect(screen).toHaveSearchParams({});
    expect(await screen.findAllByText('Mitte')).not.toHaveLength(0);
    expect(screen.getAllByText('Neukölln').length).toBeGreaterThan(0);
  });

  test('AC15: the route file has no hex colours or inline styles', () => {
    const src = fs.readFileSync(
      path.resolve(__dirname, '..', 'app/results.tsx'),
      'utf8',
    );
    expect(src).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(src).not.toMatch(/fontSize|style=\{\{/);
  });
});

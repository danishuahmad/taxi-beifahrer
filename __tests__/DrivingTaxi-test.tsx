import fs from 'node:fs';
import path from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native';

// The web build animates in JavaScript, so the values can be read in a test.
// The component reads the platform when it loads, so load it after the switch.
jest.replaceProperty(Platform, 'OS', 'web');
// eslint-disable-next-line @typescript-eslint/no-require-imports -- must load after the platform switch
const { DrivingTaxi } =
  require('../components/DrivingTaxi') as typeof import('../components/DrivingTaxi');

const STRIP = 'driving-taxi-strip';
const TAXI = 'driving-taxi';
const WHEEL = 'taxi-wheel';
const HIDDEN = { includeHiddenElements: true };

let reduceListener: ((on: boolean) => void) | undefined;
const removeListener = jest.fn();

function mockReduceMotion(on: boolean) {
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(on);
  jest
    .spyOn(AccessibilityInfo, 'addEventListener')
    .mockImplementation((_name, handler) => {
      reduceListener = handler as (on: boolean) => void;
      return { remove: removeListener };
    });
}

beforeEach(() => {
  jest.useFakeTimers();
  reduceListener = undefined;
  removeListener.mockReset();
  mockReduceMotion(false);
});

afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function start(width = 400) {
  const view = await render(<DrivingTaxi />);
  await act(async () => {});
  await fireEvent(screen.getByTestId(STRIP, HIDDEN), 'layout', {
    nativeEvent: { layout: { width, height: 100, x: 0, y: 0 } },
  });
  return view;
}

function transform() {
  const style = StyleSheet.flatten(
    screen.getByTestId(TAXI, HIDDEN).props.style,
  );
  const list = style.transform as Record<string, number>[];
  const find = (key: string) => Number(list.find((item) => key in item)?.[key]);
  return { x: find('translateX'), y: find('translateY') };
}

function rotations() {
  return screen.getAllByTestId(WHEEL, HIDDEN).map((wheel) => {
    const list = StyleSheet.flatten(wheel.props.style).transform as Record<
      string,
      string
    >[];
    return String(list.find((item) => 'rotate' in item)?.rotate);
  });
}

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

describe('<DrivingTaxi />', () => {
  test('AC4: the taxi drives left to right over time', async () => {
    await start();
    const first = transform().x;
    await advance(1000);
    const second = transform().x;
    await advance(1000);
    const third = transform().x;
    expect(second).toBeGreaterThan(first);
    expect(third).toBeGreaterThan(second);
  });

  test('AC4: the taxi loops back to the left after the drive', async () => {
    await start();
    await advance(4500);
    const late = transform().x;
    await advance(1500);
    expect(transform().x).toBeLessThan(late);
  });

  test('AC4: the taxi hops, so its vertical offset changes', async () => {
    await start();
    const seen = new Set<number>();
    for (let step = 0; step < 6; step++) {
      await advance(70);
      seen.add(transform().y);
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  test('AC4: there are two wheels and both turn over time', async () => {
    await start();
    expect(screen.getAllByTestId(WHEEL, HIDDEN)).toHaveLength(2);
    const before = rotations();
    await advance(150);
    const after = rotations();
    expect(after[0]).not.toBe(before[0]);
    expect(after[1]).not.toBe(before[1]);
  });

  test('AC5: hidden from screen readers and has no accessible text', async () => {
    await start();
    expect(screen.queryByTestId(STRIP)).toBeNull();
    expect(screen.getByTestId(STRIP, HIDDEN)).toBeTruthy();
    expect(screen.queryAllByText(/./)).toHaveLength(0);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  test('AC6: with reduce motion the taxi is shown and stands still', async () => {
    mockReduceMotion(true);
    await start();
    expect(screen.getByTestId(TAXI, HIDDEN)).toBeTruthy();
    const before = transform();
    const wheels = rotations();
    await advance(3000);
    expect(transform()).toEqual(before);
    expect(rotations()).toEqual(wheels);
  });

  test('AC6: turning reduce motion on while running stops the taxi', async () => {
    await start();
    await advance(500);
    await act(async () => reduceListener?.(true));
    const before = transform();
    await advance(2000);
    expect(transform()).toEqual(before);
  });

  test('AC8: unmounting stops the animation and leaves no timers', async () => {
    // Rendering alone leaves some timers of the test setup. Count those first.
    const idle = await render(<DrivingTaxi />);
    await idle.unmount();
    await act(async () => {});
    const baseline = jest.getTimerCount();

    const { unmount } = await start();
    await advance(300);
    await unmount();
    await act(async () => {});
    expect(jest.getTimerCount()).toBeLessThanOrEqual(baseline);
    expect(removeListener).toHaveBeenCalled();
  });

  test('AC8: after unmounting, time passing changes nothing and warns nothing', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = await start();
    await advance(300);
    await unmount();
    await advance(10000);
    expect(error).not.toHaveBeenCalled();
  });

  test('AC9: DrivingTaxi.tsx has no hex colours, font sizes or pixel spacing', () => {
    const src = fs.readFileSync(
      path.resolve(__dirname, '../components/DrivingTaxi.tsx'),
      'utf8',
    );
    expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(src).not.toMatch(/fontSize/);
    expect(src).not.toMatch(/\b(padding|margin|borderRadius)\w*\s*:/);
  });
});

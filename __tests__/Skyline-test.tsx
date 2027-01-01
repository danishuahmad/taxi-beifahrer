import { render, screen } from '@testing-library/react-native';
import fs from 'node:fs';
import path from 'node:path';

import { Skyline } from '../components/Skyline';

test.each([true, false])(
  'is hidden from screen readers (wide: %s)',
  async (wide) => {
    await render(<Skyline wide={wide} />);
    expect(screen.queryByTestId('skyline')).toBeNull();
    expect(
      screen.getByTestId('skyline', { includeHiddenElements: true }),
    ).toBeTruthy();
  },
);

const SIGN = 'dead-end-sign';

describe('deadEnd option', () => {
  test.each([true, false])(
    'AC6: shows a 404 dead-end sign, hidden from screen readers (wide: %s)',
    async (wide) => {
      await render(<Skyline wide={wide} deadEnd />);
      expect(screen.queryByTestId(SIGN)).toBeNull();
      expect(screen.queryByText('404')).toBeNull();
      expect(
        screen.getByTestId(SIGN, { includeHiddenElements: true }),
      ).toBeTruthy();
      expect(
        screen.getByText('404', { includeHiddenElements: true }),
      ).toBeTruthy();
      // Sign and taxi are both hidden: no visible text at all.
      expect(screen.queryAllByText(/./)).toHaveLength(0);
    },
  );

  test.each([true, false])(
    'AC7: without the option there is no dead-end sign (wide: %s)',
    async (wide) => {
      await render(<Skyline wide={wide} />);
      expect(
        screen.queryByTestId(SIGN, { includeHiddenElements: true }),
      ).toBeNull();
      expect(
        screen.queryByText('404', { includeHiddenElements: true }),
      ).toBeNull();
      expect(
        screen.getByTestId('skyline', { includeHiddenElements: true }),
      ).toBeTruthy();
    },
  );

  test('AC10: Skyline.tsx has no hex colours or numeric font sizes', () => {
    const src = fs.readFileSync(
      path.resolve(__dirname, '../components/Skyline.tsx'),
      'utf8',
    );
    expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(src).not.toMatch(/fontSize/);
    expect(src).not.toMatch(/text-\[\d+/);
  });
});

describe('hideTaxi option', () => {
  const taxis = () =>
    screen.queryAllByText('TAXI', { includeHiddenElements: true });

  test.each([true, false])(
    'AC2: by default the street has one taxi (wide: %s)',
    async (wide) => {
      await render(<Skyline wide={wide} />);
      expect(taxis()).toHaveLength(1);
    },
  );

  test.each([true, false])(
    'AC2: with hideTaxi the skyline shows and has no taxi (wide: %s)',
    async (wide) => {
      await render(<Skyline wide={wide} hideTaxi />);
      expect(
        screen.getByTestId('skyline', { includeHiddenElements: true }),
      ).toBeTruthy();
      expect(taxis()).toHaveLength(0);
    },
  );

  test('AC10: deadEnd still shows its taxi and sign', async () => {
    await render(<Skyline wide deadEnd />);
    expect(taxis()).toHaveLength(1);
    expect(
      screen.getByTestId(SIGN, { includeHiddenElements: true }),
    ).toBeTruthy();
  });
});

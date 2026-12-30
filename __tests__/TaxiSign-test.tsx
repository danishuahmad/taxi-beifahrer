import { render, screen } from '@testing-library/react-native';

import { TaxiSign } from '../components/TaxiSign';

test.each([true, false])(
  'shows TAXI but hides it from screen readers (large: %s)',
  async (large) => {
    await render(<TaxiSign large={large} />);
    expect(screen.queryByText('TAXI')).toBeNull();
    expect(
      screen.getByText('TAXI', { includeHiddenElements: true }),
    ).toBeTruthy();
  },
);

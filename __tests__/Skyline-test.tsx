import { render, screen } from '@testing-library/react-native';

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

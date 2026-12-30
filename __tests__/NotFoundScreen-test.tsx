import { fireEvent, render, screen } from '@testing-library/react-native';

import { NotFoundScreen } from '../screens/NotFoundScreen';

const mockNavigate = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ navigate: mockNavigate }),
}));

const HEADING = "Wrong turn, this road doesn't exist";

describe('<NotFoundScreen />', () => {
  beforeEach(() => mockNavigate.mockClear());

  test('AC1: shows 404, the heading and the sub-line', async () => {
    await render(<NotFoundScreen />);
    expect(screen.getByText('404')).toBeTruthy();
    expect(screen.getByRole('header', { name: HEADING })).toBeTruthy();
    expect(
      screen.getByText(
        "The page you are looking for is not on our map. Let's get you back on the route.",
      ),
    ).toBeTruthy();
  });

  test('AC4: pressing "Back to home" navigates to /', async () => {
    await render(<NotFoundScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Back to home' }));
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  test('AC5: renders the skyline, hidden from screen readers', async () => {
    await render(<NotFoundScreen />);
    expect(screen.queryByTestId('skyline')).toBeNull();
    expect(
      screen.getByTestId('skyline', { includeHiddenElements: true }),
    ).toBeTruthy();
    expect(
      screen.getByTestId('dead-end-sign', { includeHiddenElements: true }),
    ).toBeTruthy();
  });
});

import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import Privacy from '../app/privacy';

function Home() {
  return <Text>Home page</Text>;
}

async function open() {
  await renderRouter(
    { index: Home, privacy: Privacy },
    { initialUrl: '/privacy' },
  );
}

describe('app/privacy.tsx', () => {
  test('AC9: renders the heading', async () => {
    await open();
    expect(screen.getByRole('header', { name: 'Privacy policy' })).toBeTruthy();
  });

  test('AC9: states there is no tracking', async () => {
    await open();
    expect(screen.getByText(/does not track you/i)).toBeTruthy();
    expect(
      screen.getByRole('header', { name: 'No account, no tracking' }),
    ).toBeTruthy();
  });

  test('AC9: states that only the consent choice is stored', async () => {
    await open();
    expect(screen.getByText(/only your cookie choice is stored/i)).toBeTruthy();
  });

  test('AC9: states search input and location are not sent anywhere', async () => {
    await open();
    expect(screen.getByText(/location are not sent anywhere/i)).toBeTruthy();
  });

  test('AC9: shows operator name and contact placeholders', async () => {
    await open();
    expect(screen.getByText(/\[Operator name\]/)).toBeTruthy();
    expect(screen.getByText(/\[Contact address\]/)).toBeTruthy();
  });

  test('AC10: has a link back to the home page that navigates to /', async () => {
    await open();
    await fireEvent.press(screen.getByRole('link', { name: 'Back to home' }));
    expect(await screen.findByText('Home page')).toBeTruthy();
    expect(screen).toHavePathname('/');
  });
});

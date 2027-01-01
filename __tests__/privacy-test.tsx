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

  test('AC10: no longer says there is no tracking', async () => {
    await open();
    expect(screen.queryByText(/does not track you/i)).toBeNull();
    expect(screen.queryByText(/no tracking/i)).toBeNull();
    expect(screen.getByRole('header', { name: 'No account' })).toBeTruthy();
  });

  test('AC10: says analytics load only after acceptance and declining means none', async () => {
    await open();
    expect(screen.getByRole('header', { name: 'Analytics' })).toBeTruthy();
    expect(
      screen.getByText(/if you accept, google analytics measures/i),
    ).toBeTruthy();
    expect(screen.getByText(/if you decline, no analytics load/i)).toBeTruthy();
  });

  test('AC10: states the cookie choice is stored and analytics data only after acceptance', async () => {
    await open();
    expect(screen.getByText(/your cookie choice is stored/i)).toBeTruthy();
    expect(
      screen.getByText(/if you accept, google analytics may also store/i),
    ).toBeTruthy();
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

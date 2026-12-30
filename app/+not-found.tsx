import { Link } from 'expo-router';

import { Screen } from '../components/Screen';
import { Text } from '../components/Text';

export default function NotFound() {
  return (
    <Screen className="gap-4">
      <Text variant="heading" accessibilityRole="header">
        This page doesn&apos;t exist.
      </Text>
      <Link href="/" asChild>
        <Text variant="body" accessibilityRole="link" className="underline">
          Go to home
        </Text>
      </Link>
    </Screen>
  );
}

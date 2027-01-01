import { Link } from 'expo-router';
import { Platform, View } from 'react-native';

import { useConsent } from '../hooks/useConsent';
import { Button } from './Button';
import { Text } from './Text';

export function ConsentBanner() {
  const { consent, setConsent, loading } = useConsent();

  if (Platform.OS !== 'web' || loading || consent !== null) return null;

  return (
    <View
      testID="consent-banner"
      className="w-full flex-row flex-wrap items-center justify-center gap-4 border-t-2 border-umber/10 bg-surface px-6 py-4"
    >
      <Text variant="small" className="max-w-xl">
        We store only your cookie choice on your device. Nothing is tracked.
      </Text>
      <Link href="/privacy" accessibilityRole="link">
        <Text variant="small" className="underline">
          Privacy policy
        </Text>
      </Link>
      <View className="flex-row gap-3">
        <Button label="Decline" onPress={() => setConsent('declined')} />
        <Button label="Accept" onPress={() => setConsent('accepted')} />
      </View>
    </View>
  );
}

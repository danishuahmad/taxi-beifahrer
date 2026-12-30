import {
  Outfit_400Regular,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from '@expo-google-fonts/outfit';
import { useFonts } from 'expo-font';
import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { fontNames } from '../theme/theme';

// Shows a neutral spinner until Outfit is ready. If loading fails, the children
// still render and the system font is used.
export function FontGate({ children }: Readonly<{ children?: ReactNode }>) {
  const [loaded, error] = useFonts({
    [fontNames.regular]: Outfit_400Regular,
    [fontNames.semibold]: Outfit_600SemiBold,
    [fontNames.bold]: Outfit_700Bold,
    [fontNames.extrabold]: Outfit_800ExtraBold,
  });

  if (!loaded && !error) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator accessibilityLabel="Loading" />
      </View>
    );
  }
  return <>{children}</>;
}

import {
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_700Bold,
  Roboto_900Black,
} from '@expo-google-fonts/roboto';
import { useFonts } from 'expo-font';
import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { fontNames } from '../theme/theme';

// Shows a neutral spinner until Roboto is ready. If loading fails, the children
// still render and the system font is used.
export function FontGate({ children }: Readonly<{ children?: ReactNode }>) {
  const [loaded, error] = useFonts({
    [fontNames.regular]: Roboto_400Regular,
    [fontNames.medium]: Roboto_500Medium,
    [fontNames.bold]: Roboto_700Bold,
    [fontNames.black]: Roboto_900Black,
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

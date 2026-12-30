import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '../components/Button';
import { Skyline } from '../components/Skyline';
import { TaxiSign } from '../components/TaxiSign';
import { Text } from '../components/Text';
import {
  gradientColors,
  gradientLocations,
  wideBreakpoint,
} from '../theme/theme';

export function NotFoundScreen() {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const isWide = width >= wideBreakpoint;

  return (
    <View className="w-full flex-1 bg-ivoryLight">
      <ScrollView
        className="flex-1"
        contentContainerClassName="min-h-full justify-between"
      >
        <LinearGradient
          colors={gradientColors}
          locations={gradientLocations}
          style={StyleSheet.absoluteFill}
        />
        <View
          testID="not-found-banner"
          className={`w-full max-w-6xl self-center ${isWide ? 'flex-row items-center gap-12 px-10 py-20' : 'flex-col gap-8 px-6 pb-4 pt-16'}`}
        >
          <View
            testID="not-found-hero"
            className={`gap-5 ${isWide ? 'flex-1' : 'w-full'}`}
          >
            <TaxiSign large />
            <Text variant={isWide ? 'heroWide' : 'hero'}>404</Text>
            <Button
              label="Back to home"
              accessibilityLabel="Back to home"
              onPress={() => router.navigate('/')}
              className="self-start"
            />
          </View>
          <View className={`gap-3 ${isWide ? 'flex-1' : 'w-full'}`}>
            <Text variant="title" accessibilityRole="header">
              Wrong turn, this road doesn&apos;t exist
            </Text>
            <Text variant="lead">
              The page you are looking for is not on our map. Let&apos;s get you
              back on the route.
            </Text>
          </View>
        </View>
        <Skyline wide={isWide} deadEnd />
      </ScrollView>
    </View>
  );
}

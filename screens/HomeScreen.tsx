import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CheckerStrip } from '../components/CheckerStrip';
import { Skyline } from '../components/Skyline';
import { Text } from '../components/Text';
import {
  colors,
  gradientColors,
  gradientLocations,
  wideBreakpoint,
} from '../theme/theme';

export function HomeScreen() {
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const isWide = width >= wideBreakpoint;

  return (
    <View className="w-full flex-1 bg-night">
      <ScrollView
        className="flex-1"
        contentContainerClassName="min-h-full justify-between"
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={gradientColors}
          locations={gradientLocations}
          style={StyleSheet.absoluteFill}
        />
        <View
          testID="home-banner"
          className={`w-full max-w-6xl self-center ${isWide ? 'flex-row items-center gap-12 px-10 py-20' : 'flex-col gap-8 px-6 pb-8 pt-20'}`}
        >
          <View className={`gap-5 ${isWide ? 'flex-1' : 'w-full'}`}>
            <CheckerStrip />
            <Text
              variant={isWide ? 'heroWide' : 'hero'}
              accessibilityRole="header"
            >
              Find the most profitable areas for your next fare
            </Text>
            <Text variant="lead">
              Taxi Beifahrer shows you where demand is highest, right now.
            </Text>
          </View>
          <Card className={`gap-3 shadow-2xl ${isWide ? 'w-2/5' : 'w-full'}`}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search a city or area"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Search a city or area"
              className="min-h-14 rounded-lg border border-dusk/20 bg-background px-4 font-body text-body text-text"
            />
            <Button
              label="Search"
              accessibilityLabel="Search"
              className="min-h-14"
            />
          </Card>
        </View>
        <Skyline wide={isWide} />
      </ScrollView>
    </View>
  );
}

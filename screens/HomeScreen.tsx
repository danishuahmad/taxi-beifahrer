import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { SearchField } from '../components/SearchField';
import { Skyline } from '../components/Skyline';
import { TaxiSign } from '../components/TaxiSign';
import { Text } from '../components/Text';
import {
  gradientColors,
  gradientLocations,
  wideBreakpoint,
} from '../theme/theme';

export function HomeScreen() {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const isWide = width >= wideBreakpoint;

  return (
    <View className="w-full flex-1 bg-ivoryLight">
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
          className={`w-full max-w-6xl self-center ${isWide ? 'flex-row items-center gap-12 px-10 py-20' : 'flex-col gap-8 px-6 pb-4 pt-16'}`}
        >
          <View className={`gap-5 ${isWide ? 'flex-1' : 'w-full'}`}>
            <TaxiSign large />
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
            <SearchField
              label="Search a city or area"
              value={query}
              onChangeText={setQuery}
            />
            <Button
              label="Search"
              accessibilityLabel="Search"
              onPress={() => {
                const text = query.trim();
                router.push(
                  text === ''
                    ? '/results'
                    : `/results?q=${encodeURIComponent(text)}`,
                );
              }}
              className="mx-1"
            />
          </Card>
        </View>
        <Skyline wide={isWide} />
      </ScrollView>
    </View>
  );
}

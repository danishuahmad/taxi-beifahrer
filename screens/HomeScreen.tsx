import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { TextInput, useWindowDimensions, View } from 'react-native';

import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Text } from '../components/Text';
import { gradientColors, wideBreakpoint } from '../theme/theme';

export function HomeScreen() {
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const isWide = width >= wideBreakpoint;

  return (
    <View className="w-full flex-1 bg-background">
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View
          testID="home-banner"
          className={`w-full gap-6 p-6 ${isWide ? 'flex-row items-center' : 'flex-col'}`}
        >
          <View className="flex-1 gap-2">
            <Text variant="heading">
              Find the most profitable areas for your next fare
            </Text>
            <Text>
              Taxi Beifahrer shows you where demand is highest, right now.
            </Text>
          </View>
          <Card className={`gap-4 ${isWide ? 'flex-1' : 'w-full'}`}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search a city or area"
              accessibilityLabel="Search a city or area"
              className="min-h-12 rounded-lg border border-secondary/10 bg-surface px-4 font-body text-body text-text"
            />
            <Button label="Search" accessibilityLabel="Search" />
          </Card>
        </View>
      </LinearGradient>
    </View>
  );
}

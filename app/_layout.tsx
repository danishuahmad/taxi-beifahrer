import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import '../global.css';
import { ConsentBanner } from '../components/ConsentBanner';
import { FontGate } from '../components/FontGate';

export default function RootLayout() {
  return (
    <FontGate>
      <View className="flex-1">
        <View className="flex-1">
          <Slot />
        </View>
        <ConsentBanner />
      </View>
      <StatusBar style="dark" />
    </FontGate>
  );
}

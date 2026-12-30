import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import '../global.css';
import { FontGate } from '../components/FontGate';

export default function RootLayout() {
  return (
    <FontGate>
      <Slot />
      <StatusBar style="dark" />
    </FontGate>
  );
}

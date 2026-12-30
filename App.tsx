import { StatusBar } from 'expo-status-bar';

import { FontGate } from './components/FontGate';
import { HomeScreen } from './screens/HomeScreen';

export default function App() {
  return (
    <FontGate>
      <HomeScreen />
      <StatusBar style="light" />
    </FontGate>
  );
}

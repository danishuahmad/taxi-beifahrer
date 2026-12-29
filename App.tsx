import { StatusBar } from 'expo-status-bar';

import { Card } from './components/Card';
import { FontGate } from './components/FontGate';
import { Screen } from './components/Screen';
import { Text } from './components/Text';

export default function App() {
  return (
    <FontGate>
      <Screen>
        <Card>
          <Text variant="heading">Taxi Beifahrer</Text>
        </Card>
        <StatusBar style="auto" />
      </Screen>
    </FontGate>
  );
}

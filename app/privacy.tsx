import { Link } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { Screen } from '../components/Screen';
import { Text } from '../components/Text';

const sections = [
  {
    title: 'No account',
    text: 'Next Fare has no account.',
  },
  {
    title: 'Analytics',
    text: 'If you accept, Google Analytics measures which pages you visit. If you decline, no analytics load.',
  },
  {
    title: 'What is stored',
    text: 'Your cookie choice is stored on your device. If you accept, Google Analytics may also store data on your device.',
  },
  {
    title: 'What is not sent',
    text: 'The search input and your location are not sent anywhere.',
  },
];

export default function Privacy() {
  return (
    <Screen className="justify-start p-0">
      <ScrollView
        className="w-full flex-1"
        contentContainerClassName="w-full max-w-3xl items-start gap-6 self-center p-6"
      >
        <Text variant="page" accessibilityRole="header">
          Privacy policy
        </Text>
        {sections.map((section) => (
          <View key={section.title} className="gap-2">
            <Text variant="title" accessibilityRole="header">
              {section.title}
            </Text>
            <Text>{section.text}</Text>
          </View>
        ))}
        <View className="gap-2">
          <Text variant="title" accessibilityRole="header">
            Operator
          </Text>
          <Text>Operator: IT Bright.</Text>
          <Link href="/impressum" accessibilityRole="link">
            <Text className="underline">Impressum</Text>
          </Link>
        </View>
        <Link href="/" accessibilityRole="link">
          <Text className="underline">Back to home</Text>
        </Link>
      </ScrollView>
    </Screen>
  );
}

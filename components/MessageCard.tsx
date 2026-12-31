import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from './Button';
import { Card } from './Card';
import { Text } from './Text';

type Props = {
  /** The picture above the text. */
  graphic: ReactNode;
  title: string;
  text: string;
  action: { label: string; onPress: () => void };
  /** The title is read out at once, as an error. */
  alert?: boolean;
  className?: string;
};

/** A card in place of results: a picture, what happened and what to do. */
export function MessageCard({
  graphic,
  title,
  text,
  action,
  alert = false,
  className,
}: Readonly<Props>) {
  return (
    <Card
      className={`w-full items-center justify-center gap-5 py-6 ${className ?? ''}`.trim()}
    >
      {graphic}
      <View className="max-w-md items-center gap-2">
        <Text
          variant="page"
          accessibilityRole={alert ? 'alert' : 'header'}
          className="text-center"
        >
          {title}
        </Text>
        <Text className="text-center text-umber">{text}</Text>
      </View>
      <Button
        label={action.label}
        accessibilityLabel={action.label}
        onPress={action.onPress}
      />
    </Card>
  );
}

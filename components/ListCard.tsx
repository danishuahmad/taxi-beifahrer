import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Card } from './Card';
import { headingHeight } from './MapCard';
import { ScrollArea } from './ScrollArea';
import { Text } from './Text';

type Props = {
  title: string;
  /** Small text beside the title. */
  note?: string;
  /** Fill the column beside the map card, and scroll only the rows. */
  wide?: boolean;
  children: ReactNode;
};

function EndOfList() {
  return (
    <Text variant="small" className="pt-4 text-center">
      End of the list
    </Text>
  );
}

/** A titled white card with rows. Wide, the title sits above the card. */
export function ListCard({
  title,
  note,
  wide = false,
  children,
}: Readonly<Props>) {
  const heading = (
    <View className="flex-row flex-wrap items-baseline justify-between gap-x-3">
      <Text variant={wide ? 'subheading' : 'title'} accessibilityRole="header">
        {title}
      </Text>
      {note ? <Text variant="small">{note}</Text> : null}
    </View>
  );
  if (!wide) {
    return (
      <Card className="w-full">
        <View className="pb-2">{heading}</View>
        <View>{children}</View>
        <EndOfList />
      </Card>
    );
  }
  return (
    <View className="min-h-0 w-full flex-1">
      <View className={`justify-end px-1 pb-3 ${headingHeight}`}>
        {heading}
      </View>
      <Card className="min-h-0 w-full flex-1 overflow-hidden">
        {/* The rows run to the card's edges, so its round corners cut them. */}
        <ScrollArea
          testID="results-list"
          className="-m-4 min-h-0 flex-1"
          contentContainerClassName="px-4 pb-4 pt-1"
        >
          {children}
          <EndOfList />
        </ScrollArea>
      </Card>
    </View>
  );
}

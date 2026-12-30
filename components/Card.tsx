import { View, type ViewProps } from 'react-native';

type Props = ViewProps & { className?: string };

export function Card({ className, ...rest }: Readonly<Props>) {
  return (
    <View
      className={`rounded-3xl border border-secondary/10 bg-surface p-4 ${className ?? ''}`.trim()}
      {...rest}
    />
  );
}

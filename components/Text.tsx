import { Text as RNText, type TextProps } from 'react-native';

type Variant = 'heading' | 'title' | 'body' | 'caption';

type Props = TextProps & { variant?: Variant; className?: string };

const variantClasses: Record<Variant, string> = {
  heading: 'font-heading text-heading text-text',
  title: 'font-heading text-title text-text',
  body: 'font-body text-body text-text',
  caption: 'font-body text-caption text-muted',
};

export function Text({
  variant = 'body',
  className,
  ...rest
}: Readonly<Props>) {
  return (
    <RNText
      className={`${variantClasses[variant]} ${className ?? ''}`.trim()}
      {...rest}
    />
  );
}

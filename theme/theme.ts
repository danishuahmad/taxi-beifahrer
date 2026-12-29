// The one place for the project's look. tailwind.config.ts reads it too.

export const colors = {
  primary: '#FACC15',
  secondary: '#262626',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: '#171717',
  muted: '#737373',
  success: '#16A34A',
  error: '#DC2626',
  warning: '#F59E0B',
};

// Loaded Roboto weights. Names match the keys passed to useFonts.
export const fontNames = {
  regular: 'Roboto_400Regular',
  medium: 'Roboto_500Medium',
  bold: 'Roboto_700Bold',
};

export const fontFamily = {
  body: [fontNames.regular],
  heading: [fontNames.bold],
  label: [fontNames.medium],
};

type FontSize = [string, { lineHeight: string }];

export const fontSize: Record<
  'caption' | 'body' | 'title' | 'heading',
  FontSize
> = {
  caption: ['12px', { lineHeight: '16px' }],
  body: ['16px', { lineHeight: '24px' }],
  title: ['20px', { lineHeight: '28px' }],
  heading: ['28px', { lineHeight: '36px' }],
};

// Banner gradient, from the yellow side to the dark side.
export const gradientColors = [colors.primary, colors.secondary] as const;

// Window width in px from which the home screen lays out side by side.
export const wideBreakpoint = 768;

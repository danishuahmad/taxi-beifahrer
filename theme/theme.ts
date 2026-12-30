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
  // The evening sky and city of the home banner.
  night: '#0B0B3B',
  dusk: '#4A1A8C',
  ember: '#D92B6A',
  glow: '#FF7A3D',
};

// Loaded Roboto weights. Names match the keys passed to useFonts.
export const fontNames = {
  regular: 'Roboto_400Regular',
  medium: 'Roboto_500Medium',
  bold: 'Roboto_700Bold',
  black: 'Roboto_900Black',
};

export const fontFamily = {
  body: [fontNames.regular],
  heading: [fontNames.bold],
  label: [fontNames.medium],
  display: [fontNames.black],
};

type FontSize = [string, { lineHeight: string }];

export const fontSize: Record<
  'caption' | 'body' | 'title' | 'heading' | 'hero' | 'heroWide',
  FontSize
> = {
  caption: ['12px', { lineHeight: '16px' }],
  body: ['16px', { lineHeight: '24px' }],
  title: ['20px', { lineHeight: '28px' }],
  heading: ['28px', { lineHeight: '36px' }],
  hero: ['40px', { lineHeight: '44px' }],
  heroWide: ['60px', { lineHeight: '64px' }],
};

// Banner gradient, from the night sky at the top to the glow on the horizon.
export const gradientColors = [
  colors.night,
  colors.dusk,
  colors.ember,
  colors.glow,
  colors.primary,
] as const;

// Where each gradient colour sits, from 0 (top) to 1 (bottom). The dark colours
// take the upper part, so the white text stays readable.
export const gradientLocations = [0, 0.42, 0.68, 0.84, 1] as const;

// Window width in px from which the home screen lays out side by side.
export const wideBreakpoint = 768;

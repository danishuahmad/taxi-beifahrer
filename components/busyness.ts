import type { Busyness } from '../services/dummyApi';
import { colors } from '../theme/theme';

export const busynessLevels: readonly Busyness[] = [
  'quiet',
  'busy',
  'veryBusy',
];

export const busynessLabel: Record<Busyness, string> = {
  quiet: 'Quiet',
  busy: 'Busy',
  veryBusy: 'Very Busy',
};

export const busynessColor: Record<Busyness, string> = {
  quiet: colors.success,
  busy: colors.warning,
  veryBusy: colors.error,
};

export const busynessRank: Record<Busyness, number> = {
  quiet: 0,
  busy: 1,
  veryBusy: 2,
};

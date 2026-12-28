import type { KitchenQuickGuide } from './types'

/** Shared by the lesson card, metadata, and the downloadable heat cheat sheet. */
export const WOK_HEAT_GUIDE: KitchenQuickGuide = {
  question: 'How hot should a wok be?',
  answer:
    'For a fast stir-fry, there is no single dial number: heat the dry wok until a bead of water flicked into it sizzles and evaporates in about a second. Add oil—it should shimmer and ripple. A piece of scallion should sizzle the moment it lands.',
  cues: [
    {
      label: 'The dry wok',
      means: 'A bead of water sizzles and disappears in about a second.',
      next: 'Ready for oil. Test a dry wok before any oil goes in.',
    },
    {
      label: 'The oil',
      means: 'It shimmers and ripples across the wok.',
      next: 'Hot enough to start stir-frying. If it is smoking heavily, lower the heat.',
    },
    {
      label: 'The scallion test',
      means: 'It sizzles as soon as it lands.',
      next: 'Start cooking in a thin, uncrowded layer.',
    },
  ],
  rescues: [
    {
      label: 'Too hot?',
      means: 'Scallion blackens at once, garlic turns tan, or the oil starts to smoke.',
      next: 'Slide the wok off the heat and lower the burner. Never add water to hot oil.',
    },
    {
      label: 'Too cool?',
      means: 'A scallion piece sits silently and the food steams.',
      next: 'Take the food out, dry the wok, and reheat before you continue.',
    },
  ],
  safety: 'Use the water test only in a dry wok before adding oil. Never pour water into hot oil—it spatters.',
  practiceRecipeIds: ['egg-fried-rice', 'hand-torn-cabbage', 'pepper-pork'],
}
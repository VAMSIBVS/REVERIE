import type { EmotionalCollection } from '../types/reverie';

export const EMOTIONAL_COLLECTIONS: EmotionalCollection[] = [
  {
    id: 'midnight-thoughts',
    name: 'MIDNIGHT THOUGHTS',
    subtitle: 'Quiet reflections after dark',
    description: 'Deep black and midnight blue introspection for late hours.',
    accentColor: '#7ca2ff',
    recommendedTimes: ['midnight', 'evening'],
  },
  {
    id: 'main-character-energy',
    name: 'MAIN CHARACTER ENERGY',
    subtitle: 'Widescreen confidence & motion',
    description: 'Dramatic golden lighting and commanding momentum.',
    accentColor: '#f5b84c',
    recommendedTimes: ['afternoon', 'evening'],
  },
  {
    id: 'the-nostalgia-room',
    name: 'THE NOSTALGIA ROOM',
    subtitle: 'Warm 35mm grain & memory',
    description: 'Faded film tones, bittersweet lyrics, and cities left behind.',
    accentColor: '#e2a46d',
    recommendedTimes: ['evening', 'afternoon'],
  },
  {
    id: 'rainy-day-memories',
    name: 'RAINY DAY MEMORIES',
    subtitle: 'Streaked glass & cool reflections',
    description: 'Muted blue tones and rain-softened city lights.',
    accentColor: '#76c2f0',
    recommendedTimes: ['evening', 'midnight', 'morning'],
  },
  {
    id: 'late-night-drives',
    name: 'LATE NIGHT DRIVES',
    subtitle: 'Neon highways & nocturnal pulse',
    description: 'Moving city lights, nocturnal basslines, and open roads.',
    accentColor: '#ff528c',
    recommendedTimes: ['midnight', 'evening'],
  },
  {
    id: 'songs-that-feel-like-home',
    name: 'SONGS THAT FEEL LIKE HOME',
    subtitle: 'Warmth, shelter & familiarity',
    description: 'Soft ambient warmth and unhurried comfort.',
    accentColor: '#f0b882',
    recommendedTimes: ['evening', 'morning'],
  },
  {
    id: 'heartbreak-collection',
    name: 'HEARTBREAK COLLECTION',
    subtitle: 'Honest ache & spacious silence',
    description: 'Expressive typography and deep emotional shadows.',
    accentColor: '#c96f8f',
    recommendedTimes: ['midnight', 'evening'],
  },
  {
    id: 'pure-happiness',
    name: 'PURE HAPPINESS',
    subtitle: 'Sunlit clarity & buoyant rhythm',
    description: 'Bright open-window energy and radiant light.',
    accentColor: '#ffd45e',
    recommendedTimes: ['morning', 'afternoon'],
  },
  {
    id: 'dreaming-in-colors',
    name: 'DREAMING IN COLORS',
    subtitle: 'Surreal haze & psychedelic drift',
    description: 'Soft lavender gradients, hazy guitars, and lucid atmospheres.',
    accentColor: '#b78cff',
    recommendedTimes: ['evening', 'midnight', 'afternoon'],
  },
  {
    id: 'sunday-slowdown',
    name: 'SUNDAY SLOWDOWN',
    subtitle: 'Warm linen & unhurried stillness',
    description: 'Gentle morning light and slow breathing tempos.',
    accentColor: '#dec194',
    recommendedTimes: ['morning', 'afternoon'],
  },
  {
    id: 'after-hours',
    name: 'AFTER HOURS',
    subtitle: 'Velvet bass & 2AM neon glow',
    description: 'Nocturnal R&B, hypnotic synths, and dimly lit rooms.',
    accentColor: '#ff6f61',
    recommendedTimes: ['midnight'],
  },
  {
    id: 'summer-memories',
    name: 'SUMMER MEMORIES',
    subtitle: 'Sun-bleached afternoons & golden air',
    description: 'Warm breeze, open windows, and timeless melodies.',
    accentColor: '#f7a554',
    recommendedTimes: ['afternoon', 'morning'],
  },
];

export function getCollectionById(id: string): EmotionalCollection | undefined {
  return EMOTIONAL_COLLECTIONS.find((c) => c.id === id);
}

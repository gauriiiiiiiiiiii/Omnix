export interface OmnixModule {
  slug: string;
  name: string;
  tagline: string;
  category: 'productivity' | 'insights' | 'utility';
  status: 'live' | 'beta' | 'planned';
}

export const moduleRegistry: OmnixModule[] = [
  {
    slug: 'tasks',
    name: 'Tasks',
    tagline: 'Plan work, assign priorities, and track progress in one board.',
    category: 'productivity',
    status: 'live',
  },
  {
    slug: 'notes',
    name: 'Notes',
    tagline: 'Capture quick ideas, meeting notes, and personal documentation.',
    category: 'productivity',
    status: 'live',
  },
  {
    slug: 'weather',
    name: 'Weather',
    tagline: 'Get location-aware weather insights for your planning workflow.',
    category: 'utility',
    status: 'beta',
  },
  {
    slug: 'analytics',
    name: 'Analytics',
    tagline: 'Monitor workspace usage and activity trends in real time.',
    category: 'insights',
    status: 'beta',
  },
  {
    slug: 'calendar',
    name: 'Calendar',
    tagline: 'Centralized schedule planning with upcoming event intelligence.',
    category: 'productivity',
    status: 'planned',
  },
  {
    slug: 'automation',
    name: 'Automation',
    tagline: 'Build trigger-based routines connecting modules and actions.',
    category: 'utility',
    status: 'planned',
  },
];

export function getModuleBySlug(slug: string) {
  return moduleRegistry.find((moduleItem) => moduleItem.slug === slug);
}

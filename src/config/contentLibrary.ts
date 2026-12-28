import type { ClassLevel, SubjectName } from './syllabus';

export interface ContentResource {
  id: string;
  title: string;
  chapter?: string;
  description: string;
  body?: string[];
  updatedAt?: string;
  /** Optional local or external image asset (e.g., mind maps, diagrams) */
  imageUrl?: string;
  imageAlt?: string;
  /** Optional external link (PDF, video, worksheet) */
  resourceUrl?: string;
  isPlaceholder?: boolean;
}

/**
 * Structured educational content library.
 *
 * Key format: `${className}::${subjectName}::${categorySlug}`
 * Add structured entries here at any time and they will render automatically
 * inside the matching chapter row (if `chapter` matches) or category list.
 */
export const CONTENT_LIBRARY: Record<string, ContentResource[]> = {
  'Class 9::Social Science (SST)::mind-maps': [
    {
      id: 'sst-p2-ch1-oceans-and-life-mind-map',
      title: 'Oceans and Life — Mind Map',
      chapter: 'Oceans and Life',
      description:
        'Visual overview covering ocean floor relief, waves/tides/currents, marine resources & livelihoods, cyclones & tsunamis, early warning & safety, UNCLOS ocean laws, and exam keywords.',
      imageUrl: '/assets/aistudio/IMG-20261227-WA0000_23784c15.jpg',
      imageAlt:
        'Class 9 SST Geography Part 2 Chapter 1 Oceans and Life Mind Map',
      updatedAt: '2026-12-28',
    },
    {
      id: 'sst-p2-ch2-life-on-earth-mind-map',
      title: 'Life on Earth — Mind Map',
      chapter: 'Life on Earth',
      description:
        'Visual overview covering biomes, major terrestrial & aquatic biomes, biome pyramid, biodiversity & ecological balance, forests & ecotourism, community conservation, GI tags, challenges, ecological commons, and quick recall points.',
      imageUrl: '/assets/aistudio/IMG-20261227-WA0001_e0b4cc68.jpg',
      imageAlt:
        'Class 9 SST Geography Part 2 Chapter 2 Life on Earth Mind Map',
      updatedAt: '2026-12-28',
    },
    {
      id: 'sst-p2-ch3-resistance-resilience-mind-map',
      title: 'Resistance and Resilience (1000–1700 CE) — Mind Map',
      chapter: 'Resistance and Resilience (1000–1700 CE)',
      description:
        'Visual overview covering invasions, Indian kingdoms’ resistance, Rajput dynasties, Maharana Pratap & Mewar, Vijayanagara Empire, Ahoms, Marathas & Swarajya, Sikh and Jat resistance, Bhakti & Sufi traditions, important terms, and key dates.',
      imageUrl: '/assets/aistudio/IMG-20261223-WA0000_ed645fb8.jpg',
      imageAlt:
        'Class 9 SST History Chapter 3 Resistance and Resilience (1000–1700 CE) Mind Map',
      updatedAt: '2026-12-28',
    },
  ],
};

export function getContentResources(
  className: ClassLevel,
  subject: SubjectName,
  categorySlug: string
): ContentResource[] {
  const key = `${className}::${subject}::${categorySlug}`;
  return CONTENT_LIBRARY[key] ?? [];
}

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
  /** Optional local or external PDF document (e.g., chapter notes) */
  pdfUrl?: string;
  pdfPages?: number;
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
  'Class 9::Social Science (SST)::notes': [
    {
      id: 'sst-p1-ch9-price-puzzle-notes-pdf',
      title: 'The Price Puzzle: What Drives the Market? — Colorful Notes',
      chapter: 'The Price Puzzle: What Drives the Market',
      description:
        'Annotated 10-page colorful notes with diagrams, graphs, mind map, and quick revision covering demand & law of demand, determinants of demand, supply & law of supply, market equilibrium, real-world dynamics, government role, and limits of intervention.',
      pdfUrl: '/assets/aistudio/Class9_Chapter9_Price_Puzzle_Colorful_Notes_3d98a796.pdf',
      pdfPages: 10,
      updatedAt: '2026-12-28',
    },
  ],
  'Class 9::Social Science (SST)::revision-notes': [
    {
      id: 'sst-p2-ch1-oceans-and-life-revision-notes',
      title: 'Oceans and Life — Short Revision Notes',
      chapter: 'Oceans and Life',
      description:
        'Visual revision sheet covering submarine/ocean floor relief landforms, waves, spring & neap tides, warm & cold ocean currents, wave landforms, and tsunamis.',
      imageUrl: '/assets/aistudio/Gemini_Generated_Image_df8204c06f104c30_8cb3d95a.png',
      imageAlt:
        'Class 9 SST Part 2 Chapter 1 Oceans and Life Short Revision Notes',
      updatedAt: '2026-12-28',
    },
  ],
  'Class 9::Science::short-revision-notes': [
    {
      id: 'sci-ch10-sound-waves-notes-part-1',
      title: 'Sound Waves — Short Revision Notes (Part 1)',
      chapter: 'Sound Waves: Characteristics and Applications',
      description:
        'Handwritten revision notes covering infrasonic, audible, and ultrasonic sound ranges, compression & rarefaction, amplitude, frequency, wavelength, and time period.',
      imageUrl: '/assets/aistudio/Gemini_Generated_Image_06679d7260ccda6c_71935dbf.png',
      imageAlt:
        'Class 9 Science Sound Waves Short Revision Notes Part 1 — Ranges, Compression, Rarefaction, Amplitude, Frequency, Wavelength, Time Period',
      updatedAt: '2026-12-28',
    },
    {
      id: 'sci-ch10-sound-waves-notes-part-2',
      title: 'Sound Waves — Short Revision Notes (Part 2)',
      chapter: 'Sound Waves: Characteristics and Applications',
      description:
        'Handwritten revision notes covering intensity, speed of sound, pitch, loudness (dB), tone & musical note, echo, reverberation, and echolocation.',
      imageUrl: '/assets/aistudio/Gemini_Generated_Image_92e6292589ad6f72_e8188f7a.png',
      imageAlt:
        'Class 9 Science Sound Waves Short Revision Notes Part 2 — Intensity, Speed of Sound, Pitch, Loudness, Echo, Reverberation, Echolocation',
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

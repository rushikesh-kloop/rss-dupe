import type { FindingCategory, FindingSeverity } from './database.types';

export const SAMPLE_VIDEO = {
  youtube_url: 'https://www.youtube.com/watch?v=V-piTfsxbww',
  video_title: 'Lovable in 15 Minutes: Build an App, Pitch Deck AND Marketing (No Code)',
  video_channel: 'YouTube Creator',
  thumbnail_url: 'https://img.youtube.com/vi/V-piTfsxbww/maxresdefault.jpg',
  overall_score: 5,
  status: 'complete' as const,
};

export interface SampleFinding {
  category: FindingCategory;
  severity: FindingSeverity;
  timestamp_marker: string | null;
  title: string;
  description: string;
  is_resolved: boolean;
}

export const SAMPLE_FINDINGS: SampleFinding[] = [
  {
    category: 'compliance',
    severity: 'critical',
    timestamp_marker: '0:00 - 15:00',
    title: 'Missing affiliate/sponsorship disclosure',
    description: 'FTC requires clear disclosure if the Lovable link is affiliate/sponsored. No disclosure was found in the video description or verbal mentions.',
    is_resolved: false,
  },
  {
    category: 'fact_check',
    severity: 'warning',
    timestamp_marker: '2:30',
    title: '$100K/month claim is misleading',
    description: 'Refers to agency gross revenue (Imaginary Space), not individual personal income. This distinction is not clarified in the video.',
    is_resolved: false,
  },
  {
    category: 'content',
    severity: 'warning',
    timestamp_marker: '0:15',
    title: '15 minutes framing is demo-optimized',
    description: 'Real prototypes take 30-90 minutes per independent reviews. The compressed timeline may set unrealistic expectations for viewers.',
    is_resolved: false,
  },
  {
    category: 'fact_check',
    severity: 'warning',
    timestamp_marker: '5:00',
    title: 'Income success rates not mentioned',
    description: '90%+ SaaS products never reach $1K MRR per Lovable\'s own data. The video does not address the typical failure rate of SaaS startups.',
    is_resolved: false,
  },
  {
    category: 'fact_check',
    severity: 'info',
    timestamp_marker: '3:45',
    title: 'Lovable platform credibility verified',
    description: '$200M Series A at $1.8B valuation, 4.7-star rating. The platform is legitimate and well-funded.',
    is_resolved: false,
  },
  {
    category: 'content',
    severity: 'info',
    timestamp_marker: '8:00',
    title: 'No-code claim is accurate with nuance',
    description: 'Output is real React/TypeScript code exportable to GitHub. While no coding is required to use Lovable, the output is production-quality code.',
    is_resolved: false,
  },
  {
    category: 'compliance',
    severity: 'warning',
    timestamp_marker: '12:00',
    title: 'VibeScamming security vulnerability not disclosed',
    description: 'Guardio Labs (April 2025) identified security vulnerabilities in AI-generated code ("VibeScamming"). This risk is not mentioned in the video.',
    is_resolved: false,
  },
];

export const SAMPLE_CATEGORY_SCORES: Record<string, number> = {
  fact_check: 5,
  audio: 8,
  visual: 7,
  content: 6,
  compliance: 3,
};

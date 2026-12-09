export type ChapterId = 'hero' | 'stack' | 'projects' | 'algorithms' | 'contact';

export interface HotspotScreenPos {
  id: ChapterId;
  code: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  visible: boolean;
}

export type SkillCategory =
  | 'Languages'
  | 'Frontend'
  | 'Backend & Data'
  | 'Cloud & Infra';

/** core = used in shipped work, familiar = comfortable, exploring = learning. */
export type SkillLevel = 'core' | 'familiar' | 'exploring';

export interface KeycapSkill {
  id: string;
  keyLabel: string; // Short crisp keycap top legend (e.g. "C++", "TS", "React")
  keyBind: string; // Physical keyboard shortcut hint
  name: string;
  category: SkillCategory;
  level: SkillLevel;
  accent: string;
  summary: string;
  proof: string;
}

export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  role: 'client' | 'gateway' | 'service' | 'worker' | 'database' | 'external';
  x: number;
  y: number;
  details: string;
  metrics: string;
}

export interface ArchEdge {
  from: string;
  to: string;
  protocol: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  category: string;
  status: string;
  summary: string;
  engineeringHighlights: string[];
  metrics: { label: string; value: string }[];
  techStack: string[];
  repoUrl: string;
  liveUrl?: string;
  /** What the live link actually is, e.g. "Live App" or "API health". */
  liveLabel?: string;
  accentColor: string;
  monitorCodeLines: string[];
  architecture: {
    summary: string;
    nodes: ArchNode[];
    edges: ArchEdge[];
  };
}

export interface CPProfile {
  id: string;
  platform: string;
  handle: string;
  url: string;
  stat: string;
  rank: string;
  focus: string;
  accent: string;
}

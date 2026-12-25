export type ProjectCategory = 'All' | 'Full-Stack' | 'Frontend' | 'Systems';

export type OpenSourceStatus = 'Merged' | 'Open' | 'Closed' | 'Issue' | 'Docs';

export type CPPlatformId = 'leetcode' | 'codeforces' | 'codechef';

export interface ProfileData {
  name: string;
  shortName?: string;
  monogram: string;
  role: string;
  heroTitleStart: string;
  heroTitleHighlight: string;
  heroTitleEnd: string;
  bannerText: string;
  bio: string;
  calloutPrefix: string;
  calloutStrike: string;
  calloutMiddle: string;
  calloutHighlight: string;
  stickyTitle: string;
  stickySubtitle: string;
  stickyBody: string;
  location: string;
  timezone: string;
  email: string;
  resumeUrl: string;
  contactEndpoint?: string;
  socials: {
    github: string;
    linkedin: string;
    gitlab?: string;
    x: string;
  };
  aboutParagraphs: string[];
  quickFacts: { label: string; value: string }[];
  goals?: string[];
}

export interface ProjectModule {
  name: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  role: string;
  tags: string[];
  visual: 'hackathon' | 'game';
  liveUrl: string;
  repoUrl: string;
  featured?: boolean;
  details: {
    overview: string;
    challenge: string;
    solution: string;
    highlights: string[];
    metrics: { label: string; value: string }[];
    modules?: ProjectModule[];
    architecture?: { label: string; caption: string }[];
    achievement?: string;
    stackNote?: string;
  };
}

export interface OpenSourceOrg {
  id: string;
  name: string;
  handle: string;
  role: string;
  period: string;
  reposCount: number;
  url: string;
  focus: string;
  source?: 'github' | 'gitlab' | 'manual';
}

export interface OpenSourceRecord {
  id: string;
  org: string;
  repo: string;
  number: string;
  title: string;
  status: OpenSourceStatus;
  date: string;
  summary: string;
  url: string;
  tags: string[];
  source?: 'github' | 'gitlab' | 'manual';
}

export interface GnomeStats {
  handle: string;
  profileUrl: string;
  totalContributions: number;
  activeDays: number;
  mergeRequestsCount: number;
  issuesCount: number;
  projects: string[];
  calendar?: Record<string, number>;
}

export interface LeetCodeStats {
  handle: string;
  profileUrl: string;
  rating: number;
  maxRating: number;
  globalRank: string;
  solved: number;
  easy: number;
  easyTotal: number;
  medium: number;
  mediumTotal: number;
  hard: number;
  hardTotal: number;
  badge: string;
  contests: number;
  ratingHistory?: number[];
}

export interface CodeforcesStats {
  handle: string;
  profileUrl: string;
  rating: number;
  maxRating: number;
  rank: string;
  maxRank: string;
  solved: number;
  contests: number;
  bestRank: string;
  ratingHistory?: number[];
}

export interface CodeChefStats {
  handle: string;
  profileUrl: string;
  stars: number;
  rating: number;
  maxRating: number;
  division: string;
  globalRank: string;
  contests: number;
  solved: number;
  ratingHistory?: number[];
}

export interface CPLogEntry {
  id: string;
  platform: CPPlatformId;
  title: string;
  kind: 'Contest' | 'Problem' | 'Milestone';
  difficulty: string;
  topic: string;
  date: string;
  note: string;
  url: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface SkillGroup {
  title: string;
  caption: string;
  items: string[];
}

export interface PortfolioData {
  lastSyncedAt?: string;
  profile: ProfileData;
  projects: ProjectItem[];
  openSource: {
    summaryNote: string;
    hiddenOrgs?: string[];
    gnome?: GnomeStats;
    orgs: OpenSourceOrg[];
    records: OpenSourceRecord[];
  };
  cp: {
    summaryNote: string;
    leetcode: LeetCodeStats;
    codeforces: CodeforcesStats;
    codechef: CodeChefStats;
    logs: CPLogEntry[];
  };
  experience: ExperienceItem[];
  skills: SkillGroup[];
}

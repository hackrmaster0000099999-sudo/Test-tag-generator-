export type UiLang = 'bn' | 'en';

export type VideoFormat = 'video' | 'shorts' | 'live';

export type VideoTone =
  | 'natural'
  | 'emotional'
  | 'educational'
  | 'entertaining'
  | 'professional'
  | 'trending';

export type TagLanguage = 'bn' | 'en' | 'mixed' | 'banglish';

export type PageRoute =
  | 'home'
  | 'generator'
  | 'saved'
  | 'blog'
  | 'contact'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'disclaimer'
  | 'dmca';

export type BlogCategory = 'all' | 'seo' | 'shorts' | 'multilingual' | 'workflow' | 'strategy';

export interface TagGroups {
  core: string[];
  mood: string[];
  discovery: string[];
  longTail: string[];
}

export interface GeneratedTagResult {
  hashtags: string[];
  studioTags: string[];
  groups: TagGroups;
  intentSummary: string;
  titleSuggestions: string[];
}

export interface SavedCollection {
  id: string;
  name: string;
  prompt: string;
  format: VideoFormat;
  tone: VideoTone;
  language: TagLanguage;
  hashtags: string[];
  studioTags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface GeneratorDraft {
  prompt: string;
  format: VideoFormat;
  tone: VideoTone;
  language: TagLanguage;
  count: number;
  hashtags: string[];
  studioTags: string[];
  groups: TagGroups;
  intentSummary: string;
  titleSuggestions: string[];
}

export interface BilingualText {
  bn: string;
  en: string;
}

export interface BlogArticleSection {
  heading: BilingualText;
  paragraphs: BilingualText[];
  bullets?: BilingualText[];
}

export interface BlogArticle {
  slug: string;
  category: Exclude<BlogCategory, 'all'>;
  image?: string;
  readTimeMinutes: number;
  publishedDate: BilingualText;
  title: BilingualText;
  excerpt: BilingualText;
  sections: BlogArticleSection[];
}

export interface LegalSection {
  id: string;
  heading: BilingualText;
  paragraphs: BilingualText[];
  bullets?: BilingualText[];
}

export interface LegalDocument {
  route: Extract<PageRoute, 'about' | 'privacy' | 'terms' | 'cookies' | 'disclaimer' | 'dmca'>;
  title: BilingualText;
  subtitle: BilingualText;
  updatedAt: BilingualText;
  sections: LegalSection[];
}

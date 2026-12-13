export type PlatformId =
  | 'youtube'
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'x'
  | 'snapchat'
  | 'telegram'
  | 'whatsapp'
  | 'linkedin'
  | 'threads'
  | 'pinterest';

export type ContentType =
  | 'long_video'
  | 'short_reel'
  | 'image'
  | 'carousel'
  | 'text'
  | 'link';

export type ScriptTone =
  | 'professional'
  | 'energetic'
  | 'educational'
  | 'storytelling'
  | 'marketing'
  | 'modern_youth';

export type ContentLength =
  | '15s'
  | '30s'
  | '60s'
  | '3m'
  | 'long_post'
  | 'thread';

export type TargetAudience =
  | 'entrepreneurs'
  | 'shoppers'
  | 'students'
  | 'creators'
  | 'general_gulf_arab';

export type ContentDialect =
  | 'modern_arabic'
  | 'gulf_saudi'
  | 'egyptian'
  | 'english';

export type ContentCategory =
  | 'tech_ai'
  | 'marketing_sales'
  | 'education'
  | 'lifestyle'
  | 'news_trends'
  | 'ecommerce';

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5';

export type AppMode = 'sandbox' | 'live';

export type ThemeMode = 'light' | 'dark';

export type NavTab = 'dashboard' | 'publisher' | 'calendar' | 'ai_studio' | 'settings';

export type PostStatus = 'published' | 'scheduled' | 'failed' | 'draft' | 'publishing';

export type DeliveryStatus = 'published' | 'scheduled' | 'failed' | 'publishing';

export type ConnectionStatusBadge = 'connected' | 'demo' | 'disconnected';

export interface PlatformSpec {
  id: PlatformId;
  nameAr: string;
  nameEn: string;
  category: 'primary' | 'extensible';
  apiLabel: string;
  oauthStandard: string;
  brandColor: string;
  badgeBgClass: string;
  badgeTextClass: string;
  titleLimit: number;
  captionLimit: number;
  hashtagLimit: number;
  supportedContentTypes: ContentType[];
  recommendedRatios: AspectRatio[];
  requiresMediaForVideo: boolean;
  capabilitySummary: string;
  setupSteps: string[];
}

export interface AccountProfile {
  id: string;
  name: string;
  handle: string;
  role: string;
  avatarInitials: string;
  accentColor: string;
  connectedPlatforms: PlatformId[];
  followersCount: number;
  monthlyViews: number;
}

export interface HashtagSet {
  id: string;
  name: string;
  category: string;
  tags: string[];
}

export interface PostTemplate {
  id: string;
  name: string;
  category: string;
  contentType: ContentType;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
  title: string;
  caption: string;
  cta: string;
  suggestedPlatforms: PlatformId[];
  tags: string[];
}

export interface MediaItem {
  id: string;
  name: string;
  kind: 'image' | 'video';
  url: string;
  sizeLabel: string;
}

export interface PlatformOverride {
  title?: string;
  caption?: string;
}

export interface PlatformDelivery {
  platform: PlatformId;
  status: DeliveryStatus;
  formattedText: string;
  externalUrl?: string;
  errorMessage?: string;
  retryCount: number;
  updatedAt: string;
}

export interface PostMetrics {
  views: number;
  likes: number;
  comments: number;
  shares: number;
}

export interface PostRecord {
  id: string;
  accountId: string;
  title: string;
  caption: string;
  linkUrl?: string;
  contentType: ContentType;
  category?: ContentCategory;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
  media: MediaItem[];
  thumbnailUrl?: string;
  hashtags: string[];
  platforms: PlatformId[];
  platformOverrides: Partial<Record<PlatformId, PlatformOverride>>;
  mode: AppMode;
  status: PostStatus;
  scheduledFor?: string;
  publishedAt?: string;
  createdAt: string;
  deliveries: PlatformDelivery[];
  metrics: PostMetrics;
}

export interface PostDraftInput {
  accountId: string;
  title: string;
  caption: string;
  linkUrl?: string;
  contentType: ContentType;
  category?: ContentCategory;
  tone: ScriptTone;
  aspectRatio: AspectRatio;
  media: MediaItem[];
  thumbnailUrl?: string;
  hashtags: string[];
  platforms: PlatformId[];
  platformOverrides: Partial<Record<PlatformId, PlatformOverride>>;
  scheduledFor?: string;
}

export interface PlatformCredentials {
  geminiApiKey?: string;
  youtubeClientId?: string;
  youtubeClientSecret?: string;
  youtubeApiKey?: string;
  metaAppId?: string;
  metaAppSecret?: string;
  metaAccessToken?: string;
  metaPageId?: string;
  instagramBusinessId?: string;
  tiktokClientKey?: string;
  tiktokClientSecret?: string;
  xClientId?: string;
  xBearerToken?: string;
  snapchatClientId?: string;
  snapchatAccessToken?: string;
  telegramBotToken?: string;
  telegramChannelId?: string;
  whatsappPhoneId?: string;
  whatsappAccessToken?: string;
  linkedinClientId?: string;
  linkedinAccessToken?: string;
  threadsAppId?: string;
  threadsAccessToken?: string;
  pinterestAppId?: string;
  pinterestAccessToken?: string;
  platformUrls?: Partial<Record<PlatformId, string>>;
}

export interface AIScriptResult {
  hook: string;
  body: string;
  cta: string;
  fullScript: string;
  wordCount: number;
  estimatedSeconds: number;
  estimatedDurationLabel: string;
}

export interface AIPlatformTitles {
  youtube: string;
  tiktok: string;
  instagram: string;
  facebook: string;
  x: string;
}

export interface AIVisualPrompt {
  id: string;
  title: string;
  promptAr: string;
  promptEn: string;
  recommendedRatio: AspectRatio;
}

export interface AIHookIdea {
  id: string;
  style: string;
  text: string;
}

export interface AIGeneratedPackage {
  topic: string;
  tone: ScriptTone;
  contentType: ContentType;
  aspectRatio: AspectRatio;
  length: ContentLength;
  audience: TargetAudience;
  dialect: ContentDialect;
  source: 'gemini' | 'local_engine';
  script: AIScriptResult;
  hookIdeas: AIHookIdea[];
  platformTitles: AIPlatformTitles;
  seoDescription: {
    youtube: string;
    social: string;
  };
  keywords: string[];
  hashtags: string[];
  visualPrompts: AIVisualPrompt[];
}

export interface AIRepurposedShort {
  id: string;
  title: string;
  hook: string;
  script: string;
  duration: string;
}

export interface AIRepurposedPack {
  sourceSummary: string;
  shorts: AIRepurposedShort[];
  authorityPost: string;
  threadPosts: string[];
  broadcastMessage: string;
  hashtags: string[];
  source: 'gemini' | 'local_engine';
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ComposerPrefill {
  title?: string;
  caption?: string;
  linkUrl?: string;
  contentType?: ContentType;
  category?: ContentCategory;
  tone?: ScriptTone;
  aspectRatio?: AspectRatio;
  hashtags?: string[];
  platforms?: PlatformId[];
  scheduledFor?: string;
  thumbnailUrl?: string;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message?: string;
}

import { createContext, useContext } from 'react';
import {
  AccountProfile,
  AppMode,
  ComposerPrefill,
  HashtagSet,
  NavTab,
  PlatformCredentials,
  PlatformId,
  PostDraftInput,
  PostRecord,
  PostTemplate,
  ThemeMode,
  ToastItem,
} from '../types';

export interface AppContextValue {
  accounts: AccountProfile[];
  activeAccount: AccountProfile;
  setActiveAccountId: (id: string) => void;
  togglePlatformConnection: (platformId: PlatformId) => void;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  posts: PostRecord[];
  activeAccountPosts: PostRecord[];
  hashtagSets: HashtagSet[];
  templates: PostTemplate[];
  addPostTemplate: (template: Omit<PostTemplate, 'id'>) => PostTemplate;
  credentials: PlatformCredentials;
  hasGeminiKey: boolean;
  updateCredentials: (partial: Partial<PlatformCredentials>) => void;
  clearAllCredentials: () => void;
  composerPrefill: ComposerPrefill | null;
  clearComposerPrefill: () => void;
  openPublisherWithPrefill: (prefill: ComposerPrefill) => void;
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  addHashtagSet: (name: string, category: string, tags: string[]) => HashtagSet;
  saveDraftPost: (draft: PostDraftInput) => PostRecord;
  publishOrSchedulePost: (
    draft: PostDraftInput,
    options?: {
      simulateFailurePlatform?: PlatformId | null;
      onPlatformStage?: (platform: PlatformId, stageLabel: string) => void;
    },
  ) => Promise<PostRecord>;
  retryPost: (postId: string) => Promise<void>;
  publishScheduledNow: (postId: string) => Promise<void>;
  reschedulePost: (postId: string, nextIso: string) => void;
  deletePost: (postId: string) => void;
  resetSandboxData: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}

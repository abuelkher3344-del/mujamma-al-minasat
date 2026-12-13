import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PLATFORM_SPECS } from '../constants/platforms';
import {
  createInitialPosts,
  DEFAULT_HASHTAG_SETS,
  DEFAULT_POST_TEMPLATES,
  INITIAL_ACCOUNTS,
} from '../constants/presets';
import {
  executeUnifiedPublish,
  retryFailedPostDeliveries,
} from '../services/platformEngine';
import { readStorage, removeStorage, writeStorage } from '../services/storage';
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
import { AppContext, AppContextValue } from './appContextStore';

function getInitialCredentials(): PlatformCredentials {
  const saved = readStorage<PlatformCredentials>('credentials', {});
  return {
    geminiApiKey: saved.geminiApiKey || import.meta.env.VITE_GEMINI_API_KEY || '',
    youtubeClientId: saved.youtubeClientId || import.meta.env.VITE_YOUTUBE_CLIENT_ID || '',
    youtubeClientSecret: saved.youtubeClientSecret || '',
    youtubeApiKey: saved.youtubeApiKey || import.meta.env.VITE_YOUTUBE_API_KEY || '',
    metaAppId: saved.metaAppId || import.meta.env.VITE_META_APP_ID || '',
    metaAppSecret: saved.metaAppSecret || '',
    metaAccessToken: saved.metaAccessToken || '',
    metaPageId: saved.metaPageId || import.meta.env.VITE_META_PAGE_ID || '',
    instagramBusinessId: saved.instagramBusinessId || '',
    tiktokClientKey: saved.tiktokClientKey || import.meta.env.VITE_TIKTOK_CLIENT_KEY || '',
    tiktokClientSecret: saved.tiktokClientSecret || '',
    xClientId: saved.xClientId || import.meta.env.VITE_X_CLIENT_ID || '',
    xBearerToken: saved.xBearerToken || '',
    snapchatClientId: saved.snapchatClientId || import.meta.env.VITE_SNAPCHAT_CLIENT_ID || '',
    snapchatAccessToken: saved.snapchatAccessToken || '',
    telegramBotToken: saved.telegramBotToken || import.meta.env.VITE_TELEGRAM_BOT_TOKEN || '',
    telegramChannelId: saved.telegramChannelId || import.meta.env.VITE_TELEGRAM_CHANNEL_ID || '',
    whatsappPhoneId: saved.whatsappPhoneId || '',
    whatsappAccessToken: saved.whatsappAccessToken || '',
    linkedinClientId: saved.linkedinClientId || '',
    linkedinAccessToken: saved.linkedinAccessToken || '',
    threadsAppId: saved.threadsAppId || '',
    threadsAccessToken: saved.threadsAccessToken || '',
    pinterestAppId: saved.pinterestAppId || '',
    pinterestAccessToken: saved.pinterestAccessToken || '',
    platformUrls: saved.platformUrls || {},
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<AccountProfile[]>(() =>
    readStorage<AccountProfile[]>('accounts', INITIAL_ACCOUNTS),
  );
  const [activeAccountId, setActiveAccountIdState] = useState<string>(() =>
    readStorage<string>('active_account', INITIAL_ACCOUNTS[0].id),
  );
  const [mode, setModeState] = useState<AppMode>(() =>
    readStorage<AppMode>('app_mode', 'sandbox'),
  );
  const [theme, setThemeState] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>('theme', 'dark'),
  );
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [posts, setPosts] = useState<PostRecord[]>(() =>
    readStorage<PostRecord[]>('posts', createInitialPosts()),
  );
  const [hashtagSets, setHashtagSets] = useState<HashtagSet[]>(() =>
    readStorage<HashtagSet[]>('hashtag_sets', DEFAULT_HASHTAG_SETS),
  );
  const [templates, setTemplates] = useState<PostTemplate[]>(() =>
    readStorage<PostTemplate[]>('post_templates', DEFAULT_POST_TEMPLATES),
  );
  const [credentials, setCredentials] = useState<PlatformCredentials>(() => getInitialCredentials());
  const [composerPrefill, setComposerPrefill] = useState<ComposerPrefill | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    writeStorage('theme', theme);
  }, [theme]);

  useEffect(() => {
    writeStorage('accounts', accounts);
  }, [accounts]);

  useEffect(() => {
    writeStorage('posts', posts);
  }, [posts]);

  useEffect(() => {
    writeStorage('hashtag_sets', hashtagSets);
  }, [hashtagSets]);

  useEffect(() => {
    writeStorage('post_templates', templates);
  }, [templates]);

  useEffect(() => {
    writeStorage('credentials', credentials);
  }, [credentials]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const setActiveAccountId = useCallback(
    (id: string) => {
      setActiveAccountIdState(id);
      writeStorage('active_account', id);
      const found = accounts.find((acc) => acc.id === id);
      if (found) {
        addToast({
          type: 'info',
          title: `تم التبديل إلى ${found.name}`,
          message: `${found.connectedPlatforms.length} منصات متصلة جاهزة للعمل`,
        });
      }
    },
    [accounts, addToast],
  );

  const activeAccount = useMemo(
    () => accounts.find((acc) => acc.id === activeAccountId) ?? accounts[0],
    [accounts, activeAccountId],
  );

  const togglePlatformConnection = useCallback(
    (platformId: PlatformId) => {
      const targetId = activeAccount.id;
      const isCurrentlyConnected = activeAccount.connectedPlatforms.includes(platformId);
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== targetId) return acc;
          const next = isCurrentlyConnected
            ? acc.connectedPlatforms.filter((id) => id !== platformId)
            : [...acc.connectedPlatforms, platformId];
          return { ...acc, connectedPlatforms: next };
        }),
      );
      addToast({
        type: isCurrentlyConnected ? 'info' : 'success',
        title: isCurrentlyConnected
          ? `تم تعطيل قناة ${PLATFORM_SPECS[platformId].nameAr}`
          : `تم تفعيل قناة ${PLATFORM_SPECS[platformId].nameAr}`,
      });
    },
    [activeAccount, addToast],
  );

  const updateCredentials = useCallback(
    (partial: Partial<PlatformCredentials>) => {
      setCredentials((prev) => ({ ...prev, ...partial }));
      addToast({
        type: 'success',
        title: 'تم حفظ المفاتيح والإعدادات بأمان',
        message: 'تُحفظ المفاتيح محلياً على جهازك فقط ولا تُشارك مع أي طرف خارجي.',
      });
    },
    [addToast],
  );

  const clearAllCredentials = useCallback(() => {
    setCredentials({});
    removeStorage('credentials');
    addToast({
      type: 'info',
      title: 'تم مسح جميع مفاتيح API المحفوظة محلياً',
    });
  }, [addToast]);

  const setMode = useCallback(
    (nextMode: AppMode) => {
      setModeState(nextMode);
      writeStorage('app_mode', nextMode);
      addToast({
        type: nextMode === 'sandbox' ? 'info' : 'warning',
        title:
          nextMode === 'sandbox'
            ? 'تم تفعيل وضع المحاكاة (Sandbox Mode)'
            : 'تم تفعيل وضع التشغيل الحقيقي (Live Mode)',
        message:
          nextMode === 'sandbox'
            ? 'جميع عمليات النشر والجدولة والاختبار تعمل فوراً بأمان تام.'
            : 'سيتم التحقق من مفاتيح API لكل منصة قبل الإرسال الفعلي.',
      });
    },
    [addToast],
  );

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const activeAccountPosts = useMemo(
    () =>
      posts
        .filter((post) => post.accountId === activeAccount.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [posts, activeAccount.id],
  );

  const openPublisherWithPrefill = useCallback((prefill: ComposerPrefill) => {
    setComposerPrefill(prefill);
    setActiveTab('publisher');
  }, []);

  const clearComposerPrefill = useCallback(() => {
    setComposerPrefill(null);
  }, []);

  const addHashtagSet = useCallback(
    (name: string, category: string, tags: string[]): HashtagSet => {
      const normalizedTags = tags
        .map((tag) => (tag.startsWith('#') ? tag.trim() : `#${tag.trim()}`))
        .filter((tag) => tag.length > 1);
      const created: HashtagSet = {
        id: `hs-${Date.now()}`,
        name: name.trim(),
        category: category.trim() || 'مخصص',
        tags: normalizedTags,
      };
      setHashtagSets((prev) => [created, ...prev]);
      addToast({
        type: 'success',
        title: 'تم حفظ مجموعة الوسوم',
        message: `"${created.name}" أصبحت متاحة بنقرة واحدة في القائمة الذكية.`,
      });
      return created;
    },
    [addToast],
  );

  const addPostTemplate = useCallback(
    (template: Omit<PostTemplate, 'id'>): PostTemplate => {
      const created: PostTemplate = {
        ...template,
        id: `tpl-${Date.now()}`,
      };
      setTemplates((prev) => [created, ...prev]);
      addToast({
        type: 'success',
        title: 'تم حفظ القالب الجديد',
        message: `"${created.name}" متاح الآن في قائمة القوالب الجاهزة.`,
      });
      return created;
    },
    [addToast],
  );

  const saveDraftPost = useCallback(
    (draft: PostDraftInput): PostRecord => {
      const nowIso = new Date().toISOString();
      const newDraft: PostRecord = {
        id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        accountId: draft.accountId,
        title: draft.title.trim() || 'مسودة بدون عنوان',
        caption: draft.caption.trim(),
        linkUrl: draft.linkUrl?.trim() || undefined,
        contentType: draft.contentType,
        category: draft.category,
        tone: draft.tone,
        aspectRatio: draft.aspectRatio,
        media: draft.media,
        thumbnailUrl: draft.thumbnailUrl,
        hashtags: draft.hashtags,
        platforms: draft.platforms,
        platformOverrides: draft.platformOverrides,
        mode,
        status: 'draft',
        createdAt: nowIso,
        deliveries: [],
        metrics: { views: 0, likes: 0, comments: 0, shares: 0 },
      };
      setPosts((prev) => [newDraft, ...prev]);
      addToast({
        type: 'success',
        title: 'تم حفظ المسودة في السجل',
        message: 'يمكنك استعراضها واستكمال نشرها في أي وقت من لوحة المتابعة.',
      });
      return newDraft;
    },
    [mode, addToast],
  );

  const publishOrSchedulePost = useCallback(
    async (
      draft: PostDraftInput,
      options?: {
        simulateFailurePlatform?: PlatformId | null;
        onPlatformStage?: (platform: PlatformId, stageLabel: string) => void;
      },
    ): Promise<PostRecord> => {
      const execution = await executeUnifiedPublish(draft, {
        mode,
        credentials,
        simulateFailurePlatform: options?.simulateFailurePlatform,
        onPlatformStage: options?.onPlatformStage,
      });

      const nowIso = new Date().toISOString();
      const newPost: PostRecord = {
        id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        accountId: draft.accountId,
        title: draft.title.trim(),
        caption: draft.caption.trim(),
        linkUrl: draft.linkUrl?.trim() || undefined,
        contentType: draft.contentType,
        category: draft.category,
        tone: draft.tone,
        aspectRatio: draft.aspectRatio,
        media: draft.media,
        thumbnailUrl: draft.thumbnailUrl,
        hashtags: draft.hashtags,
        platforms: draft.platforms,
        platformOverrides: draft.platformOverrides,
        mode,
        status: execution.status,
        scheduledFor: draft.scheduledFor,
        publishedAt: execution.status === 'published' ? nowIso : undefined,
        createdAt: nowIso,
        deliveries: execution.deliveries,
        metrics:
          execution.status === 'published'
            ? {
                views: mode === 'sandbox' ? Math.floor(1200 + Math.random() * 6800) : 12,
                likes: mode === 'sandbox' ? Math.floor(110 + Math.random() * 650) : 2,
                comments: mode === 'sandbox' ? Math.floor(14 + Math.random() * 85) : 0,
                shares: mode === 'sandbox' ? Math.floor(18 + Math.random() * 140) : 0,
              }
            : { views: 0, likes: 0, comments: 0, shares: 0 },
      };

      setPosts((prev) => [newPost, ...prev]);

      if (newPost.status === 'scheduled') {
        addToast({
          type: 'success',
          title: 'تمت جدولة المنشور بنجاح',
          message: `سيُنشر تلقائياً عبر ${newPost.platforms.length} منصات في الموعد المحدد.`,
        });
      } else if (newPost.status === 'published') {
        addToast({
          type: 'success',
          title: 'تم النشر الموحد بنجاح',
          message: `نُشر المحتوى على جميع المنصات المختارة (${newPost.platforms.length}).`,
        });
      } else {
        addToast({
          type: 'warning',
          title: 'اكتمل النشر مع تعثر جزئي',
          message: 'يمكنك مراجعة سبب التعثر وإعادة المحاولة بنقرة واحدة من لوحة المتابعة.',
        });
      }

      return newPost;
    },
    [mode, credentials, addToast],
  );

  const retryPost = useCallback(
    async (postId: string) => {
      const target = posts.find((p) => p.id === postId);
      if (!target) return;

      const updated = await retryFailedPostDeliveries(target, { mode, credentials });
      setPosts((prev) => prev.map((p) => (p.id === postId ? updated : p)));

      if (updated.status === 'published') {
        addToast({
          type: 'success',
          title: 'نجحت إعادة المحاولة',
          message: 'تم إكمال نشر المنشور على جميع المنصات المتعثرة.',
        });
      } else {
        addToast({
          type: 'error',
          title: 'لا يزال هناك تعثر في الإرسال',
          message: 'تحقق من حالة المفاتيح أو سبب الخطأ الموضح أسفل المنشور.',
        });
      }
    },
    [posts, mode, credentials, addToast],
  );

  const publishScheduledNow = useCallback(
    async (postId: string) => {
      const target = posts.find((p) => p.id === postId);
      if (!target) return;

      const execution = await executeUnifiedPublish(
        {
          accountId: target.accountId,
          title: target.title,
          caption: target.caption,
          linkUrl: target.linkUrl,
          contentType: target.contentType,
          tone: target.tone,
          aspectRatio: target.aspectRatio,
          media: target.media,
          thumbnailUrl: target.thumbnailUrl,
          hashtags: target.hashtags,
          platforms: target.platforms,
          platformOverrides: target.platformOverrides,
          scheduledFor: undefined,
        },
        { mode, credentials },
      );

      const nowIso = new Date().toISOString();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                status: execution.status,
                scheduledFor: undefined,
                publishedAt: execution.status === 'published' ? nowIso : p.publishedAt,
                deliveries: execution.deliveries,
                metrics:
                  execution.status === 'published'
                    ? { views: 2450, likes: 218, comments: 29, shares: 44 }
                    : p.metrics,
              }
            : p,
        ),
      );

      addToast({
        type: execution.status === 'published' ? 'success' : 'warning',
        title:
          execution.status === 'published'
            ? 'تم النشر الفوري للمنشور المجدول'
            : 'تعذر النشر على بعض المنصات',
      });
    },
    [posts, mode, credentials, addToast],
  );

  const reschedulePost = useCallback(
    (postId: string, nextIso: string) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                status: 'scheduled',
                scheduledFor: nextIso,
                deliveries: p.deliveries.map((d) => ({
                  ...d,
                  status: 'scheduled',
                  errorMessage: undefined,
                  updatedAt: new Date().toISOString(),
                })),
              }
            : p,
        ),
      );
      addToast({
        type: 'success',
        title: 'تم تحديث موعد الجدولة',
      });
    },
    [addToast],
  );

  const deletePost = useCallback(
    (postId: string) => {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      addToast({
        type: 'info',
        title: 'تم حذف المنشور من السجل',
      });
    },
    [addToast],
  );

  const resetSandboxData = useCallback(() => {
    const fresh = createInitialPosts();
    setPosts(fresh);
    setHashtagSets(DEFAULT_HASHTAG_SETS);
    setAccounts(INITIAL_ACCOUNTS);
    addToast({
      type: 'info',
      title: 'تمت استعادة البيانات التجريبية الافتراضية',
    });
  }, [addToast]);

  const value: AppContextValue = {
    accounts,
    activeAccount,
    setActiveAccountId,
    togglePlatformConnection,
    mode,
    setMode,
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
    posts,
    activeAccountPosts,
    hashtagSets,
    templates,
    addPostTemplate,
    credentials,
    hasGeminiKey: Boolean(credentials.geminiApiKey?.trim()),
    updateCredentials,
    clearAllCredentials,
    composerPrefill,
    clearComposerPrefill,
    openPublisherWithPrefill,
    toasts,
    addToast,
    dismissToast,
    addHashtagSet,
    saveDraftPost,
    publishOrSchedulePost,
    retryPost,
    publishScheduledNow,
    reschedulePost,
    deletePost,
    resetSandboxData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

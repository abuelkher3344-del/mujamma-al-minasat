import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CustomPlatformLink,
  DEMO_PLATFORM_LINKS,
  parseCustomPlatformLinksJson,
} from '../constants/platformLinks';
import {
  createAllDefaultPlatformSettings,
  PLATFORM_ORDER,
  PLATFORM_SPECS,
} from '../constants/platforms';
import {
  createInitialPosts,
  DEFAULT_HASHTAG_SETS,
  DEFAULT_POST_TEMPLATES,
  INITIAL_ACCOUNTS,
} from '../constants/presets';
import {
  resolveGoogleClientId,
  revokeGoogleToken,
  signInWithGoogle,
} from '../services/authService';
import {
  buildGmailComposeUrl,
  isValidEmail,
  sendViaEmailJs,
  sendViaGmailApi,
  sendViaWebhook,
  validateEmailMessage,
} from '../services/emailService';
import {
  createSeedCampaigns,
  createSeedInboxThreads,
  createSeedSmartLinks,
  createSeedYouTubeVideos,
} from '../services/mockData';
import {
  executeUnifiedPublish,
  retryFailedPostDeliveries,
} from '../services/platformEngine';
import { readStorage, removeStorage, writeStorage } from '../services/storage';
import {
  AccountProfile,
  AdCampaign,
  AppearancePrefs,
  AppMode,
  AuthUser,
  ComposerPrefill,
  EmailLogEntry,
  EmailMessageInput,
  EmailTransport,
  HashtagSet,
  InboxThread,
  NavTab,
  NotificationPrefs,
  PlatformCredentials,
  PlatformId,
  PlatformSettings,
  PostDraftInput,
  PostRecord,
  PostTemplate,
  SettingsSection,
  SmartLinkPage,
  ThemeMode,
  ToastItem,
  YouTubeVideo,
} from '../types';
import { AppContext, AppContextValue } from './appContextStore';

const NAV_TABS: NavTab[] = [
  'summary',
  'analytics',
  'inbox',
  'planning',
  'publisher',
  'youtube',
  'meta',
  'platform',
  'websites',
  'ai_studio',
  'smartlinks',
  'ads',
  'connections',
  'settings',
];

const DEFAULT_NOTIFICATIONS: NotificationPrefs = {
  newComments: true,
  newMessages: true,
  publishResults: true,
  weeklyReport: true,
  adsAlerts: false,
};

const DEFAULT_APPEARANCE: AppearancePrefs = {
  fontScale: 1,
  direction: 'rtl',
  compactSidebar: false,
  reduceMotion: false,
};

function getInitialCredentials(): PlatformCredentials {
  const saved = readStorage<PlatformCredentials>('credentials', {});
  return {
    ...saved,
    geminiApiKey: saved.geminiApiKey || import.meta.env.VITE_GEMINI_API_KEY || '',
    googleClientId: saved.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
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
    blueskyHandle: saved.blueskyHandle || '',
    blueskyAppPassword: saved.blueskyAppPassword || '',
    websiteUrl: saved.websiteUrl || '',
    websiteApiToken: saved.websiteApiToken || '',
    gbpLocationId: saved.gbpLocationId || '',
    gbpAccessToken: saved.gbpAccessToken || '',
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
  const [activeTab, setActiveTabState] = useState<NavTab>(() => {
    const saved = readStorage<string>('active_tab', 'summary');
    return (NAV_TABS as string[]).includes(saved) ? (saved as NavTab) : 'summary';
  });
  const [activePlatform, setActivePlatform] = useState<PlatformId>(() => {
    const saved = readStorage<string>('active_platform', 'tiktok');
    return (PLATFORM_ORDER as string[]).includes(saved) ? (saved as PlatformId) : 'tiktok';
  });
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('platforms');
  const [settingsPlatform, setSettingsPlatform] = useState<PlatformId>('youtube');

  // Auth & Gmail
  const [authUser, setAuthUser] = useState<AuthUser | null>(() =>
    readStorage<AuthUser | null>('auth_user', null),
  );
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [emailLogs, setEmailLogs] = useState<EmailLogEntry[]>(() =>
    readStorage<EmailLogEntry[]>('email_logs', []),
  );
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(() => ({
    ...DEFAULT_NOTIFICATIONS,
    ...readStorage<Partial<NotificationPrefs>>('notification_prefs', {}),
  }));

  // Per-platform & appearance settings
  const [platformSettings, setPlatformSettings] = useState<Record<PlatformId, PlatformSettings>>(() => ({
    ...createAllDefaultPlatformSettings(),
    ...readStorage<Partial<Record<PlatformId, PlatformSettings>>>('platform_settings', {}),
  }));
  const [appearance, setAppearance] = useState<AppearancePrefs>(() => ({
    ...DEFAULT_APPEARANCE,
    ...readStorage<Partial<AppearancePrefs>>('appearance', {}),
  }));

  // Posts & studio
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
  const [platformLinks, setPlatformLinks] = useState<CustomPlatformLink[]>(() => {
    const saved = readStorage<CustomPlatformLink[] | null>('custom_platform_links_v1', null);
    return Array.isArray(saved) ? saved : DEMO_PLATFORM_LINKS;
  });
  const [platformLinksSource, setPlatformLinksSource] = useState<'demo' | 'custom'>(() => {
    const saved = readStorage<string>('custom_platform_links_source_v1', 'demo');
    return saved === 'custom' ? 'custom' : 'demo';
  });
  const [newPostModalOpen, setNewPostModalOpen] = useState(false);
  const [newPostModalTargets, setNewPostModalTargets] = useState<string[]>(() =>
    DEMO_PLATFORM_LINKS.map((item) => item.id),
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Inbox, Ads, SmartLinks, YouTube
  const [inboxThreads, setInboxThreads] = useState<InboxThread[]>(() =>
    readStorage<InboxThread[]>('inbox_threads', createSeedInboxThreads()),
  );
  const [adCampaigns, setAdCampaigns] = useState<AdCampaign[]>(() =>
    readStorage<AdCampaign[]>('ad_campaigns', createSeedCampaigns()),
  );
  const [smartLinkPage, setSmartLinkPage] = useState<SmartLinkPage>(() =>
    readStorage<SmartLinkPage>('smartlink_page_v2', createSeedSmartLinks(INITIAL_ACCOUNTS[0].handle)),
  );
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>(() =>
    readStorage<YouTubeVideo[]>('youtube_videos', createSeedYouTubeVideos()),
  );

  // Effects
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    writeStorage('theme', theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.dir = appearance.direction;
    root.lang = appearance.direction === 'rtl' ? 'ar' : 'en';
    root.style.fontSize = `${Math.round(appearance.fontScale * 16)}px`;
    writeStorage('appearance', appearance);
  }, [appearance]);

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

  useEffect(() => {
    writeStorage('auth_user', authUser);
  }, [authUser]);

  useEffect(() => {
    writeStorage('email_logs', emailLogs.slice(0, 30));
  }, [emailLogs]);

  useEffect(() => {
    writeStorage('notification_prefs', notificationPrefs);
  }, [notificationPrefs]);

  useEffect(() => {
    writeStorage('platform_settings', platformSettings);
  }, [platformSettings]);

  useEffect(() => {
    writeStorage('inbox_threads', inboxThreads);
  }, [inboxThreads]);

  useEffect(() => {
    writeStorage('ad_campaigns', adCampaigns);
  }, [adCampaigns]);

  useEffect(() => {
    writeStorage('smartlink_page_v2', smartLinkPage);
  }, [smartLinkPage]);

  useEffect(() => {
    writeStorage('custom_platform_links_v1', platformLinks);
  }, [platformLinks]);

  useEffect(() => {
    writeStorage('custom_platform_links_source_v1', platformLinksSource);
  }, [platformLinksSource]);

  useEffect(() => {
    writeStorage('youtube_videos', youtubeVideos);
  }, [youtubeVideos]);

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

  const setActiveTab = useCallback((tab: NavTab) => {
    setActiveTabState(tab);
    writeStorage('active_tab', tab);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigate = useCallback(
    (tab: NavTab, options?: { platform?: PlatformId; settingsSection?: SettingsSection }) => {
      if (options?.platform) {
        setActivePlatform(options.platform);
        writeStorage('active_platform', options.platform);
        if (tab === 'settings') setSettingsPlatform(options.platform);
      }
      if (options?.settingsSection) setSettingsSection(options.settingsSection);
      setActiveTab(tab);
    },
    [setActiveTab],
  );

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
          ? `تم فصل قناة ${PLATFORM_SPECS[platformId].nameAr}`
          : `تم ربط وتفعيل ${PLATFORM_SPECS[platformId].nameAr}`,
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
        message: 'تُحفظ المفاتيح محلياً في متصفحك فقط ولا تُشارك مع أي طرف خارجي.',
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
            ? 'تم تفعيل وضع المعاينة التجريبي (Demo Mode)'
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

  // ── Auth & Gmail ──
  const signInWithGoogleAccount = useCallback(
    async (options?: { includeGmailSend?: boolean; clientId?: string }): Promise<AuthUser> => {
      const clientId = resolveGoogleClientId(options?.clientId ?? credentials.googleClientId);
      const session = await signInWithGoogle({
        clientId,
        includeGmailSend: options?.includeGmailSend ?? true,
        loginHint: authUser?.email,
      });
      const user: AuthUser = {
        id: session.profile.sub,
        name: session.profile.name,
        email: session.profile.email,
        avatarUrl: session.profile.picture,
        provider: 'google',
        signedInAt: new Date().toISOString(),
        gmailScopeGranted: session.gmailScopeGranted,
      };
      setGoogleAccessToken(session.accessToken);
      setAuthUser(user);
      addToast({
        type: 'success',
        title: `مرحباً ${user.name}`,
        message: session.gmailScopeGranted
          ? `تم تسجيل الدخول عبر ${user.email} مع تفعيل الإرسال المباشر عبر Gmail.`
          : `تم تسجيل الدخول عبر ${user.email}.`,
      });
      return user;
    },
    [credentials.googleClientId, authUser?.email, addToast],
  );

  const signInDemoGmail = useCallback(
    (name: string, email: string): AuthUser => {
      const cleanEmail = email.trim();
      if (!isValidEmail(cleanEmail)) {
        throw new Error('أدخل بريد Gmail صالحاً للمتابعة.');
      }
      const user: AuthUser = {
        id: `demo-${Date.now()}`,
        name: name.trim() || cleanEmail.split('@')[0],
        email: cleanEmail,
        provider: 'demo',
        signedInAt: new Date().toISOString(),
        gmailScopeGranted: false,
      };
      setGoogleAccessToken(null);
      setAuthUser(user);
      addToast({
        type: 'success',
        title: `تم تسجيل الدخول (${user.email})`,
        message: 'جلسة محلية نشطة — يمكنك اختبار إرسال الرسائل أو ربط Google OAuth للإرسال الفعلي.',
      });
      return user;
    },
    [addToast],
  );

  const signOut = useCallback(() => {
    if (googleAccessToken) revokeGoogleToken(googleAccessToken);
    setGoogleAccessToken(null);
    setAuthUser(null);
    removeStorage('auth_user');
    addToast({ type: 'info', title: 'تم تسجيل الخروج من حساب Gmail' });
  }, [googleAccessToken, addToast]);

  const sendEmailToGmail = useCallback(
    async (msg: EmailMessageInput): Promise<EmailLogEntry> => {
      const errs = validateEmailMessage(msg);
      if (errs.length > 0) {
        throw new Error(errs[0]);
      }

      let transport: EmailTransport = 'preview';
      let detail = '';

      try {
        if (googleAccessToken && authUser?.gmailScopeGranted) {
          transport = 'gmail_api';
          detail = await sendViaGmailApi(googleAccessToken, msg, authUser.email);
        } else if (
          credentials.emailjsServiceId?.trim() &&
          credentials.emailjsTemplateId?.trim() &&
          credentials.emailjsPublicKey?.trim()
        ) {
          transport = 'emailjs';
          detail = await sendViaEmailJs(
            {
              serviceId: credentials.emailjsServiceId,
              templateId: credentials.emailjsTemplateId,
              publicKey: credentials.emailjsPublicKey,
            },
            msg,
            authUser?.name,
          );
        } else if (credentials.emailWebhookUrl?.trim()) {
          transport = 'webhook';
          detail = await sendViaWebhook(credentials.emailWebhookUrl, msg, authUser?.email);
        } else {
          transport = 'preview';
          detail =
            'وضع المعاينة المحلية: أضف Google OAuth Client ID أو EmailJS أو Webhook للإرسال التلقائي في الخلفية.';
        }

        const entry: EmailLogEntry = {
          id: `mail-${Date.now()}`,
          to: msg.to.trim(),
          subject: msg.subject.trim(),
          body: msg.body,
          transport,
          status: transport === 'preview' ? 'preview' : 'sent',
          detail,
          createdAt: new Date().toISOString(),
        };
        setEmailLogs((prev) => [entry, ...prev]);

        if (transport === 'preview') {
          addToast({
            type: 'info',
            title: 'تم تجهيز الرسالة في وضع المعاينة',
            message: 'يمكنك فتح مسودة Gmail الجاهزة بنقرة واحدة أو تفعيل الإرسال التلقائي من الإعدادات.',
          });
          // Offer instant compose URL in logs UI; don't force popup unless requested.
          void buildGmailComposeUrl(msg);
        } else {
          addToast({
            type: 'success',
            title: `تم إرسال الرسالة إلى ${msg.to.trim()}`,
            message: detail,
          });
        }
        return entry;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const failedEntry: EmailLogEntry = {
          id: `mail-${Date.now()}`,
          to: msg.to.trim(),
          subject: msg.subject.trim(),
          body: msg.body,
          transport,
          status: 'failed',
          detail: message,
          createdAt: new Date().toISOString(),
        };
        setEmailLogs((prev) => [failedEntry, ...prev]);
        addToast({ type: 'error', title: 'تعذر إرسال الرسالة', message });
        throw err;
      }
    },
    [googleAccessToken, authUser, credentials, addToast],
  );

  const updateNotificationPrefs = useCallback(
    (partial: Partial<NotificationPrefs>) => {
      setNotificationPrefs((prev) => ({ ...prev, ...partial }));
    },
    [],
  );

  const updatePlatformSettings = useCallback(
    (platform: PlatformId, partial: Partial<PlatformSettings>) => {
      setPlatformSettings((prev) => ({
        ...prev,
        [platform]: { ...prev[platform], ...partial },
      }));
      addToast({
        type: 'success',
        title: `تم حفظ إعدادات ${PLATFORM_SPECS[platform].nameAr}`,
      });
    },
    [addToast],
  );

  const updateAppearance = useCallback((partial: Partial<AppearancePrefs>) => {
    setAppearance((prev) => ({ ...prev, ...partial }));
  }, []);

  // ── Posts & Publisher ──
  const activeAccountPosts = useMemo(
    () =>
      posts
        .filter((post) => post.accountId === activeAccount.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [posts, activeAccount.id],
  );

  const openPublisherWithPrefill = useCallback(
    (prefill: ComposerPrefill) => {
      setComposerPrefill(prefill);
      setActiveTab('publisher');
    },
    [setActiveTab],
  );

  const clearComposerPrefill = useCallback(() => {
    setComposerPrefill(null);
  }, []);

  const importPlatformLinksJson = useCallback(
    (rawJson: string): { ok: boolean; count: number; message: string } => {
      const result = parseCustomPlatformLinksJson(rawJson);
      if (!result.ok) {
        addToast({ type: 'error', title: 'تعذر استيراد الملف', message: result.message });
        return { ok: false, count: 0, message: result.message };
      }
      setPlatformLinks(result.links);
      setPlatformLinksSource('custom');
      addToast({
        type: 'success',
        title: `تم استيراد ${result.links.length} رابطاً محلياً`,
        message: 'حُفظت في متصفحك فقط (localStorage) ولن تُرفع إلى الإنترنت أو GitHub.',
      });
      return { ok: true, count: result.links.length, message: result.message };
    },
    [addToast],
  );

  const addPlatformLink = useCallback(
    (link: Omit<CustomPlatformLink, 'id'>) => {
      const created: CustomPlatformLink = {
        ...link,
        id: `custom-${link.platform}-${Date.now()}`,
      };
      setPlatformLinks((prev) => [created, ...prev]);
      setPlatformLinksSource('custom');
      addToast({ type: 'success', title: `تمت إضافة "${created.title}" محلياً` });
    },
    [addToast],
  );

  const removePlatformLink = useCallback(
    (id: string) => {
      setPlatformLinks((prev) => prev.filter((item) => item.id !== id));
      setPlatformLinksSource('custom');
      addToast({ type: 'info', title: 'تم حذف الرابط من القائمة المحلية' });
    },
    [addToast],
  );

  const clearPlatformLinks = useCallback(() => {
    setPlatformLinks([]);
    setPlatformLinksSource('custom');
    addToast({
      type: 'info',
      title: 'تم إفراغ قائمة الروابط',
      message: 'يمكنك استيراد ملف JSON محلي أو استعادة القائمة التجريبية في أي وقت.',
    });
  }, [addToast]);

  const resetDemoPlatformLinks = useCallback(() => {
    setPlatformLinks(DEMO_PLATFORM_LINKS);
    setPlatformLinksSource('demo');
    addToast({ type: 'info', title: 'تمت استعادة القائمة التجريبية العامة' });
  }, [addToast]);

  const openNewPostModal = useCallback(
    (targetIds?: string[]) => {
      setNewPostModalTargets(
        targetIds && targetIds.length > 0 ? targetIds : platformLinks.map((item) => item.id),
      );
      setNewPostModalOpen(true);
    },
    [platformLinks],
  );

  const closeNewPostModal = useCallback(() => {
    setNewPostModalOpen(false);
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
        platformFormats: draft.platformFormats,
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
        message: 'يمكنك استعراضها واستكمال نشرها في أي وقت من التخطيط أو الملخص.',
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
        platformFormats: draft.platformFormats,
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
          message: 'يمكنك مراجعة سبب التعثر وإعادة المحاولة بنقرة واحدة.',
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
          platformFormats: target.platformFormats,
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
      addToast({ type: 'success', title: 'تم تحديث موعد الجدولة' });
    },
    [addToast],
  );

  const deletePost = useCallback(
    (postId: string) => {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      addToast({ type: 'info', title: 'تم حذف المنشور من السجل' });
    },
    [addToast],
  );

  // ── Unified Inbox ──
  const unreadInboxCount = useMemo(
    () => inboxThreads.filter((t) => t.unread && !t.resolved).length,
    [inboxThreads],
  );

  const replyToThread = useCallback(
    (threadId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const now = new Date().toISOString();
      setInboxThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                unread: false,
                updatedAt: now,
                messages: [...t.messages, { id: `msg-${Date.now()}`, from: 'me', text: clean, at: now }],
              }
            : t,
        ),
      );
      addToast({ type: 'success', title: 'تم إرسال الرد بنجاح' });
    },
    [addToast],
  );

  const toggleThreadResolved = useCallback((threadId: string) => {
    setInboxThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, resolved: !t.resolved, unread: false } : t,
      ),
    );
  }, []);

  const markThreadRead = useCallback((threadId: string) => {
    setInboxThreads((prev) =>
      prev.map((t) => (t.id === threadId && t.unread ? { ...t, unread: false } : t)),
    );
  }, []);

  // ── Ads, SmartLinks, YouTube Studio ──
  const toggleCampaignStatus = useCallback(
    (id: string) => {
      setAdCampaigns((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const next = c.status === 'active' ? 'paused' : 'active';
          return { ...c, status: next };
        }),
      );
      addToast({ type: 'info', title: 'تم تحديث حالة الحملة الإعلانية' });
    },
    [addToast],
  );

  const createCampaign = useCallback(
    (campaign: Omit<AdCampaign, 'id' | 'spend' | 'impressions' | 'clicks' | 'conversions' | 'revenue'>) => {
      const created: AdCampaign = {
        ...campaign,
        id: `cmp-${Date.now()}`,
        spend: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue: 0,
      };
      setAdCampaigns((prev) => [created, ...prev]);
      addToast({ type: 'success', title: `تم إنشاء حملة "${created.name}"` });
    },
    [addToast],
  );

  const updateSmartLinkPage = useCallback(
    (next: SmartLinkPage) => {
      setSmartLinkPage(next);
      addToast({ type: 'success', title: 'تم حفظ صفحة الروابط الذكية' });
    },
    [addToast],
  );

  const addYouTubeVideo = useCallback(
    (video: Omit<YouTubeVideo, 'id' | 'views' | 'likes' | 'comments' | 'watchHours' | 'ctr'>) => {
      const created: YouTubeVideo = {
        ...video,
        id: `yt-${Date.now()}`,
        views: video.visibility === 'public' ? 140 : 0,
        likes: video.visibility === 'public' ? 18 : 0,
        comments: video.visibility === 'public' ? 3 : 0,
        watchHours: video.visibility === 'public' ? 12 : 0,
        ctr: video.visibility === 'public' ? 7.4 : 0,
      };
      setYoutubeVideos((prev) => [created, ...prev]);
      addToast({
        type: 'success',
        title: video.kind === 'short' ? 'تم نشر/جدولة YouTube Short' : 'تم رفع الفيديو إلى استوديو يوتيوب',
      });
    },
    [addToast],
  );

  const updateYouTubeVideo = useCallback(
    (id: string, partial: Partial<YouTubeVideo>) => {
      setYoutubeVideos((prev) => prev.map((v) => (v.id === id ? { ...v, ...partial } : v)));
      addToast({ type: 'success', title: 'تم تحديث بيانات الفيديو' });
    },
    [addToast],
  );

  const resetSandboxData = useCallback(() => {
    setPosts(createInitialPosts());
    setHashtagSets(DEFAULT_HASHTAG_SETS);
    setAccounts(INITIAL_ACCOUNTS);
    setInboxThreads(createSeedInboxThreads());
    setAdCampaigns(createSeedCampaigns());
    setSmartLinkPage(createSeedSmartLinks(INITIAL_ACCOUNTS[0].handle));
    setPlatformLinks(DEMO_PLATFORM_LINKS);
    setPlatformLinksSource('demo');
    setYoutubeVideos(createSeedYouTubeVideos());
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
    activePlatform,
    navigate,
    settingsSection,
    setSettingsSection,
    settingsPlatform,
    setSettingsPlatform,
    authUser,
    googleAccessToken,
    signInModalOpen,
    setSignInModalOpen,
    signInWithGoogleAccount,
    signInDemoGmail,
    signOut,
    sendEmailToGmail,
    emailLogs,
    notificationPrefs,
    updateNotificationPrefs,
    platformSettings,
    updatePlatformSettings,
    appearance,
    updateAppearance,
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
    platformLinks,
    platformLinksSource,
    importPlatformLinksJson,
    addPlatformLink,
    removePlatformLink,
    clearPlatformLinks,
    resetDemoPlatformLinks,
    newPostModalOpen,
    newPostModalTargets,
    openNewPostModal,
    closeNewPostModal,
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
    inboxThreads,
    unreadInboxCount,
    replyToThread,
    toggleThreadResolved,
    markThreadRead,
    adCampaigns,
    toggleCampaignStatus,
    createCampaign,
    smartLinkPage,
    updateSmartLinkPage,
    youtubeVideos,
    addYouTubeVideo,
    updateYouTubeVideo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

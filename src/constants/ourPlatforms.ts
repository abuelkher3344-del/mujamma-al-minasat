import { ContentType, PlatformId } from '../types';

export type OurPlatformCategory = 'web' | 'youtube' | 'social' | 'messaging';

export interface OurPlatformLink {
  id: string;
  title: string;
  tag: string;
  platform: PlatformId;
  url: string;
  category: OurPlatformCategory;
}

/**
 * The 23 verified official platforms, channels, and websites from links.txt
 * and the Abu Al-Khair Tech portal. Pure reference data — no secrets or keys.
 */
export const OUR_PLATFORMS: OurPlatformLink[] = [
  {
    id: 'web-abuelkher',
    title: 'موقع أبو الخير للتقنية',
    tag: 'موقع ويب',
    platform: 'website',
    url: 'https://abuelkher3344-del.github.io/',
    category: 'web',
  },
  {
    id: 'web-fastsafe',
    title: 'موقع نقل العفش',
    tag: 'موقع ويب',
    platform: 'website',
    url: 'https://abuelkher3344-del.github.io/fast-safe-moving-sa/',
    category: 'web',
  },
  {
    id: 'tg-official',
    title: 'قناة تليجرام الرسمية (أبو الخير للتقنية والحلول الرقمية)',
    tag: 'تليجرام',
    platform: 'telegram',
    url: 'https://t.me/abu_elkher_tech_hub',
    category: 'messaging',
  },
  {
    id: 'li-main',
    title: 'لينكدإن (LinkedIn)',
    tag: 'لينكدإن',
    platform: 'linkedin',
    url: 'https://www.linkedin.com/in/mahmoud-abu-elkher-5a660a456',
    category: 'social',
  },
  {
    id: 'yt-kikaty',
    title: 'يوتيوب — كيكاتي (Kikaty)',
    tag: 'يوتيوب',
    platform: 'youtube',
    url: 'https://www.youtube.com/@kikaaa120',
    category: 'youtube',
  },
  {
    id: 'yt-mishkat',
    title: 'يوتيوب — مشكاة النبوة',
    tag: 'يوتيوب',
    platform: 'youtube',
    url: 'https://www.youtube.com/@mishkatalnubuwa',
    category: 'youtube',
  },
  {
    id: 'yt-khabaya',
    title: 'يوتيوب — خبايا الموبايل',
    tag: 'يوتيوب',
    platform: 'youtube',
    url: 'https://www.youtube.com/@KhabayaMobile',
    category: 'youtube',
  },
  {
    id: 'yt-aklwshurb',
    title: 'يوتيوب — أكل وشرب صح',
    tag: 'يوتيوب',
    platform: 'youtube',
    url: 'https://youtube.com/@aklwshurbsah?si=L0aCyDH1znKNcCEH',
    category: 'youtube',
  },
  {
    id: 'yt-phoneconf',
    title: 'يوتيوب — اعترافات الهاتف',
    tag: 'يوتيوب',
    platform: 'youtube',
    url: 'https://youtube.com/@phoneconfessions?si=ji9TSjxhz8_eb9ZX',
    category: 'youtube',
  },
  {
    id: 'yt-laqta',
    title: 'يوتيوب — لقطة من التاريخ',
    tag: 'يوتيوب',
    platform: 'youtube',
    url: 'https://youtube.com/@laqtaminaltarikh-h5p?si=7VVOX072dkaHSOBz',
    category: 'youtube',
  },
  {
    id: 'yt-matbakh',
    title: 'يوتيوب — علم المطبخ',
    tag: 'يوتيوب',
    platform: 'youtube',
    url: 'https://www.youtube.com/@ElmElMatbakh',
    category: 'youtube',
  },
  {
    id: 'tt-main',
    title: 'تيك توك — الحساب الأول',
    tag: 'تيك توك',
    platform: 'tiktok',
    url: 'https://www.tiktok.com/@abuelkher2233',
    category: 'social',
  },
  {
    id: 'tt-second',
    title: 'تيك توك — الحساب الثاني',
    tag: 'تيك توك',
    platform: 'tiktok',
    url: 'https://www.tiktok.com/@tota2sat',
    category: 'social',
  },
  {
    id: 'ig-kikaty',
    title: 'إنستغرام',
    tag: 'إنستغرام',
    platform: 'instagram',
    url: 'https://www.instagram.com/kikaty232',
    category: 'social',
  },
  {
    id: 'snap-kikaty',
    title: 'سناب شات',
    tag: 'سناب شات',
    platform: 'snapchat',
    url: 'https://www.snapchat.com/add/kikaty232?share_id=VCciozzUDzU&locale=ar-AE',
    category: 'social',
  },
  {
    id: 'fb-1',
    title: 'فيسبوك 1',
    tag: 'فيسبوك',
    platform: 'facebook',
    url: 'https://www.facebook.com/share/1ANyffyWdZ/',
    category: 'social',
  },
  {
    id: 'fb-2',
    title: 'فيسبوك 2',
    tag: 'فيسبوك',
    platform: 'facebook',
    url: 'https://www.facebook.com/share/1AP2f9zCzU/',
    category: 'social',
  },
  {
    id: 'fb-3',
    title: 'فيسبوك 3',
    tag: 'فيسبوك',
    platform: 'facebook',
    url: 'https://www.facebook.com/share/1HJUTgCWv4/',
    category: 'social',
  },
  {
    id: 'tg-fx',
    title: 'تليجرام (التداول MT5)',
    tag: 'تليجرام',
    platform: 'telegram',
    url: 'https://t.me/elkher_fx',
    category: 'messaging',
  },
  {
    id: 'x-main',
    title: 'X (تويتر)',
    tag: 'X (تويتر)',
    platform: 'x',
    url: 'https://x.com/MahmoudAbuv8',
    category: 'social',
  },
  {
    id: 'wa-channel',
    title: 'قناة واتساب',
    tag: 'واتساب',
    platform: 'whatsapp',
    url: 'https://whatsapp.com/channel/0029Vb9ulZl23n3oe1DsxA3b',
    category: 'messaging',
  },
  {
    id: 'ig-tech',
    title: 'إنستغرام الجديد',
    tag: 'إنستغرام',
    platform: 'instagram',
    url: 'https://www.instagram.com/abuelkher_tech/',
    category: 'social',
  },
  {
    id: 'threads-tech',
    title: 'Threads',
    tag: 'Threads',
    platform: 'threads',
    url: 'https://www.threads.net/@abuelkher_tech',
    category: 'social',
  },
];

export const ALL_OUR_PLATFORM_IDS: string[] = OUR_PLATFORMS.map((p) => p.id);

export const DEFAULT_PLATFORM_URLS: Partial<Record<PlatformId, string>> = {
  website: 'https://abuelkher3344-del.github.io/',
  telegram: 'https://t.me/abu_elkher_tech_hub',
  linkedin: 'https://www.linkedin.com/in/mahmoud-abu-elkher-5a660a456',
  youtube: 'https://www.youtube.com/@kikaaa120',
  tiktok: 'https://www.tiktok.com/@abuelkher2233',
  instagram: 'https://www.instagram.com/abuelkher_tech/',
  snapchat: 'https://www.snapchat.com/add/kikaty232?share_id=VCciozzUDzU&locale=ar-AE',
  facebook: 'https://www.facebook.com/share/1ANyffyWdZ/',
  x: 'https://x.com/MahmoudAbuv8',
  whatsapp: 'https://whatsapp.com/channel/0029Vb9ulZl23n3oe1DsxA3b',
  threads: 'https://www.threads.net/@abuelkher_tech',
};

export const OUR_PLATFORM_CATEGORIES: {
  id: 'all' | OurPlatformCategory;
  label: string;
}[] = [
  { id: 'all', label: `الكل (${OUR_PLATFORMS.length})` },
  {
    id: 'youtube',
    label: `يوتيوب (${OUR_PLATFORMS.filter((p) => p.category === 'youtube').length})`,
  },
  {
    id: 'social',
    label: `سوشيال (${OUR_PLATFORMS.filter((p) => p.category === 'social').length})`,
  },
  {
    id: 'messaging',
    label: `تليجرام وواتساب (${OUR_PLATFORMS.filter((p) => p.category === 'messaging').length})`,
  },
  {
    id: 'web',
    label: `المواقع (${OUR_PLATFORMS.filter((p) => p.category === 'web').length})`,
  },
];

export function getOurPlatformsByType(platform: PlatformId): OurPlatformLink[] {
  return OUR_PLATFORMS.filter((item) => item.platform === platform);
}

export function getOurPlatformsByTypes(platforms: PlatformId[]): OurPlatformLink[] {
  const set = new Set<PlatformId>(platforms);
  return OUR_PLATFORMS.filter((item) => set.has(item.platform));
}

export function formatShortUrlPreview(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    return `${host}${path}`;
  } catch {
    return url;
  }
}

// ───────────────────────── Local-only Publish Webhook (localStorage) ─────────────────────────

export const PUBLISH_WEBHOOK_STORAGE_KEY = 'mujamma_v1_publish_webhook_url';

export function readPublishWebhookUrl(): string {
  try {
    if (typeof window === 'undefined') return '';
    return window.localStorage.getItem(PUBLISH_WEBHOOK_STORAGE_KEY)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function writePublishWebhookUrl(url: string): void {
  try {
    if (typeof window === 'undefined') return;
    const clean = url.trim();
    if (!clean) {
      window.localStorage.removeItem(PUBLISH_WEBHOOK_STORAGE_KEY);
    } else {
      window.localStorage.setItem(PUBLISH_WEBHOOK_STORAGE_KEY, clean);
    }
  } catch {
    // Ignore storage quota / private-mode errors gracefully
  }
}

export function isValidWebhookUrl(url: string): boolean {
  const clean = url.trim();
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export interface PublishWebhookPayload {
  source: 'mujamma-al-minasat';
  title: string;
  caption: string;
  linkUrl?: string;
  hashtags: string[];
  fullText: string;
  contentType?: ContentType;
  targets: {
    id: string;
    title: string;
    platform: PlatformId;
    url: string;
  }[];
  sentAt: string;
}

export async function dispatchPublishWebhook(
  webhookUrl: string,
  payload: PublishWebhookPayload,
): Promise<{ ok: boolean; status?: number; message: string }> {
  const clean = webhookUrl.trim();
  if (!isValidWebhookUrl(clean)) {
    return {
      ok: false,
      message: 'أدخل رابط Webhook صالحاً يبدأ بـ https:// (أو http://localhost للتجربة المحلية).',
    };
  }

  try {
    const response = await fetch(clean, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: `رفض خادم Webhook الطلب (HTTP ${response.status}). تحقق من الرابط والصلاحيات.`,
      };
    }

    return {
      ok: true,
      status: response.status,
      message: `تم إرسال المنشور و${payload.targets.length} منصة إلى Webhook بنجاح (HTTP ${response.status}).`,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      message: `تعذر الاتصال بـ Webhook (قد يكون بسبب CORS أو انقطاع الشبكة): ${detail}`,
    };
  }
}

// ───────────────────────── Clipboard & Multi-Platform Direct Open ─────────────────────────

export function formatDirectPostText(input: {
  title?: string;
  caption?: string;
  linkUrl?: string;
  hashtags?: string[];
}): string {
  const title = input.title?.trim() ?? '';
  const caption = input.caption?.trim() ?? '';
  const linkUrl = input.linkUrl?.trim() ?? '';
  const tags = (input.hashtags ?? [])
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith('#') ? t : `#${t.replace(/\s+/g, '_')}`));

  return [title, caption, linkUrl ? `🔗 ${linkUrl}` : '', tags.join(' ')].filter(Boolean).join('\n\n');
}

export function parseHashtagsInput(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\s,،]+/)
        .map((token) => token.trim())
        .filter(Boolean)
        .map((token) => (token.startsWith('#') ? token : `#${token}`)),
    ),
  );
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function openSelectedPlatforms(targets: OurPlatformLink[]): {
  opened: OurPlatformLink[];
  blocked: OurPlatformLink[];
} {
  const opened: OurPlatformLink[] = [];
  const blocked: OurPlatformLink[] = [];

  for (const target of targets) {
    try {
      const win = window.open(target.url, '_blank', 'noopener,noreferrer');
      if (win === null) {
        blocked.push(target);
      } else {
        opened.push(target);
      }
    } catch {
      blocked.push(target);
    }
  }

  return { opened, blocked };
}

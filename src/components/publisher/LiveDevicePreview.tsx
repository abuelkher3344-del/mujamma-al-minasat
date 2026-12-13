import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  MessageCircle,
  Play,
  Repeat2,
  Share2,
  ThumbsUp,
} from 'lucide-react';
import { PLATFORM_SPECS } from '../../constants/platforms';
import { getEffectivePlatformText } from '../../services/platformEngine';
import {
  AccountProfile,
  AspectRatio,
  ContentType,
  MediaItem,
  PlatformId,
  PlatformOverride,
} from '../../types';
import { PlatformIcon } from '../ui/BrandIcons';

interface LiveDevicePreviewProps {
  account: AccountProfile;
  title: string;
  caption: string;
  linkUrl?: string;
  contentType: ContentType;
  aspectRatio: AspectRatio;
  media: MediaItem[];
  thumbnailUrl?: string;
  hashtags: string[];
  selectedPlatforms: PlatformId[];
  platformOverrides: Partial<Record<PlatformId, PlatformOverride>>;
}

const PREVIEW_PLATFORMS: PlatformId[] = ['youtube', 'tiktok', 'instagram', 'facebook', 'x'];

export const LiveDevicePreview: React.FC<LiveDevicePreviewProps> = ({
  account,
  title,
  caption,
  linkUrl,
  contentType,
  aspectRatio,
  media,
  thumbnailUrl,
  hashtags,
  selectedPlatforms,
  platformOverrides,
}) => {
  const [previewPlatform, setPreviewPlatform] = useState<PlatformId>('youtube');
  const [carouselIndex, setCarouselIndex] = useState(0);

  const activePreviewPlatform: PlatformId = useMemo(() => {
    if (selectedPlatforms.includes(previewPlatform)) return previewPlatform;
    const firstMatch = PREVIEW_PLATFORMS.find((p) => selectedPlatforms.includes(p));
    return firstMatch ?? previewPlatform;
  }, [previewPlatform, selectedPlatforms]);

  const formatted = useMemo(
    () =>
      getEffectivePlatformText(
        {
          title,
          caption,
          hashtags,
          linkUrl,
          contentType,
          platformOverrides,
        },
        activePreviewPlatform,
      ),
    [title, caption, hashtags, linkUrl, contentType, platformOverrides, activePreviewPlatform],
  );

  const safeSlideIndex = media.length > 0 ? carouselIndex % media.length : 0;
  const activeMedia = media[safeSlideIndex];
  const visualUrl = activeMedia?.url ?? thumbnailUrl;

  const isVerticalPreview =
    activePreviewPlatform === 'tiktok' ||
    (activePreviewPlatform === 'youtube' && contentType === 'short_reel') ||
    (activePreviewPlatform === 'instagram' && aspectRatio === '9:16');

  return (
    <div className="glass-panel rounded-3xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
            معاينة الجوال الحية
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            شاهد التصميم والنص تماماً كما سيظهر للمشاهد
          </p>
        </div>
        <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
          تحديث فوري
        </span>
      </div>

      {/* Platform Preview Switcher Tabs */}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {PREVIEW_PLATFORMS.map((pid) => {
          const spec = PLATFORM_SPECS[pid];
          const isCurrent = activePreviewPlatform === pid;
          const isTargeted = selectedPlatforms.includes(pid);
          return (
            <button
              key={pid}
              type="button"
              onClick={() => setPreviewPlatform(pid)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                isCurrent
                  ? 'bg-[#0F2942] text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                  : isTargeted
                    ? 'bg-white/90 text-slate-700 hover:bg-white dark:bg-slate-800 dark:text-slate-200'
                    : 'bg-slate-200/50 text-slate-400 hover:text-slate-600 dark:bg-slate-900/50 dark:text-slate-500'
              }`}
            >
              <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
              <span>{spec.nameAr}</span>
            </button>
          );
        })}
      </div>

      {/* Phone Mockup Frame */}
      <div className="mx-auto mt-4 w-full max-w-[330px] rounded-[2.4rem] border-[6px] border-slate-900 bg-slate-950 p-2 shadow-2xl dark:border-slate-700">
        {/* Speaker Notch & Status Bar */}
        <div className="flex items-center justify-between px-4 pb-2 pt-1 text-[10px] font-bold text-slate-300">
          <span>9:41</span>
          <div className="h-3.5 w-20 rounded-full bg-slate-800" />
          <span>5G</span>
        </div>

        {/* Screen Canvas */}
        <div
          className={`overflow-hidden rounded-[1.8rem] ${
            isVerticalPreview
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100'
          }`}
        >
          {/* Vertical TikTok / Shorts Screen */}
          {isVerticalPreview ? (
            <div className="relative flex h-[430px] flex-col justify-between bg-gradient-to-b from-slate-800 to-slate-950">
              {visualUrl ? (
                <img
                  src={visualUrl}
                  alt="معاينة الغلاف"
                  className="absolute inset-0 h-full w-full object-cover opacity-90"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#0F2942] to-[#0284C7] p-6 text-center">
                  <Play className="h-12 w-12 text-white/85" />
                  <p className="mt-2 text-xs font-bold text-sky-100">
                    معاينة الفيديو العمودي 9:16
                  </p>
                </div>
              )}

              <div className="relative z-10 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent px-4 py-3 text-xs font-bold">
                <span>{activePreviewPlatform === 'tiktok' ? 'أتابعه | لك' : 'Shorts'}</span>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] backdrop-blur">
                  {PLATFORM_SPECS[activePreviewPlatform].nameAr}
                </span>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: account.accentColor }}
                    >
                      {account.avatarInitials}
                    </span>
                    <span className="truncate text-xs font-bold">{account.handle}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs font-extrabold">
                    {formatted.title || 'عنوان الفيديو الجذاب'}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-200">
                    {formatted.caption || 'اكتب النص أو الوصف ليظهر هنا مباشرة...'}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-3 text-white/95">
                  <div className="flex flex-col items-center">
                    <Heart className="h-5 w-5" />
                    <span className="text-[10px]">1.4K</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <MessageCircle className="h-5 w-5" />
                    <span className="text-[10px]">128</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <Share2 className="h-5 w-5" />
                    <span className="text-[10px]">84</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Feed Card Screen (YouTube 16:9 / Instagram / Facebook / X) */
            <div className="min-h-[410px] pb-4">
              {/* Top Platform Bar */}
              <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-2.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-extrabold text-white"
                    style={{ backgroundColor: account.accentColor }}
                  >
                    {account.avatarInitials}
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-bold">{account.name}</span>
                    <span className="block text-[10px] text-slate-400">الآن • عام</span>
                  </div>
                </div>
                <PlatformIcon platform={activePreviewPlatform} className="h-4 w-4 text-slate-500" />
              </div>

              {/* Media Viewport */}
              {(visualUrl || contentType !== 'text') && contentType !== 'text' && (
                <div
                  className={`relative w-full overflow-hidden bg-slate-100 dark:bg-slate-800 ${
                    aspectRatio === '1:1' ? 'aspect-square' : 'aspect-video'
                  }`}
                >
                  {visualUrl ? (
                    <img
                      src={visualUrl}
                      alt="معاينة المنشور"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F2942] to-[#0284C7] p-4 text-center text-white">
                      <Play className="h-9 w-9 opacity-90" />
                      <span className="mt-1.5 text-[11px] font-bold">
                        مقاس المعاينة ({aspectRatio})
                      </span>
                    </div>
                  )}

                  {media.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="الشريحة السابقة"
                        onClick={() =>
                          setCarouselIndex((prev) => (prev - 1 + media.length) % media.length)
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1 text-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="الشريحة التالية"
                        onClick={() => setCarouselIndex((prev) => (prev + 1) % media.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1 text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="absolute bottom-2 left-2 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-bold text-white">
                        {safeSlideIndex + 1} / {media.length}
                      </span>
                    </>
                  )}
                </div>
              )}

              {/* Content Text */}
              <div className="px-3.5 pt-3">
                {formatted.title && (
                  <h4 className="font-heading text-xs font-extrabold leading-snug text-slate-900 dark:text-white">
                    {formatted.title}
                  </h4>
                )}

                <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {formatted.caption || 'اكتب نص المنشور أو الوصف وستظهر المعاينة المنسقة هنا فوراً...'}
                </p>

                {contentType === 'link' && linkUrl && (
                  <div className="mt-2.5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] dark:border-slate-700 dark:bg-slate-800/80">
                    <span className="truncate font-semibold text-sky-700 dark:text-sky-300">
                      {linkUrl}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </div>
                )}

                {/* Engagement Bar */}
                <div className="mt-3.5 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp className="h-3.5 w-3.5" /> إعجاب
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="h-3.5 w-3.5" /> تعليق
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Repeat2 className="h-3.5 w-3.5" /> مشاركة
                    </span>
                  </div>
                  <Bookmark className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

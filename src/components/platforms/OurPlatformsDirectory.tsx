import React, { useMemo, useState } from 'react';
import { Copy, ExternalLink, Globe2, PlusCircle, Search } from 'lucide-react';
import {
  copyTextToClipboard,
  formatShortUrlPreview,
  OUR_PLATFORM_CATEGORIES,
  OUR_PLATFORMS,
  OurPlatformCategory,
} from '../../constants/ourPlatforms';
import { useApp } from '../../context/appContextStore';
import { PlatformChip } from '../ui/BrandIcons';

interface OurPlatformsDirectoryProps {
  compact?: boolean;
  title?: string;
  onQuickPost?: (targetIds?: string[]) => void;
}

export const OurPlatformsDirectory: React.FC<OurPlatformsDirectoryProps> = ({
  compact = false,
  title = 'دليل منصاتنا وقنواتنا الرسمية (فتح مباشر)',
  onQuickPost,
}) => {
  const { openNewPostModal, addToast } = useApp();
  const [category, setCategory] = useState<'all' | OurPlatformCategory>('all');
  const [query, setQuery] = useState('');

  const handleOpenComposer = (targetIds?: string[]) => {
    if (onQuickPost) {
      onQuickPost(targetIds);
    } else {
      openNewPostModal(targetIds);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OUR_PLATFORMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const handleCopyUrl = async (label: string, url: string) => {
    const ok = await copyTextToClipboard(url);
    addToast({
      type: ok ? 'success' : 'error',
      title: ok ? `تم نسخ رابط ${label}` : 'تعذر نسخ الرابط',
      message: ok ? formatShortUrlPreview(url) : undefined,
    });
  };

  return (
    <section className="glass-panel gradient-border-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-0.5 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
              <Globe2 className="h-3.5 w-3.5" />
              <span>{OUR_PLATFORMS.length} منصة وقناة مربوطة</span>
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
              مرجع مباشر — روابط رسمية
            </span>
          </div>
          <h3 className="font-heading mt-2 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
            {title}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            جميع روابط أبو الخير للتقنية والقنوات والمواقع الـ 23 جاهزة للفتح المباشر في تبويب جديد أو النشر السريع.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenComposer(filtered.map((item) => item.id))}
          className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
        >
          <PlusCircle className="h-4 w-4" />
          <span>
            إنشاء منشور جديد ({filtered.length === OUR_PLATFORMS.length ? 'الكل' : filtered.length})
          </span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {OUR_PLATFORM_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                category === cat.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/85 px-3 py-2 dark:border-slate-700/80 dark:bg-slate-900/70">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم القناة أو الرابط..."
            className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none sm:w-56 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs font-bold text-slate-400 dark:border-slate-700">
          لا توجد منصات مطابقة لعبارة البحث الحالية.
        </div>
      ) : (
        <div
          className={`mt-4 grid gap-3 ${
            compact
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }`}
        >
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 transition hover:border-indigo-400/70 hover:shadow-md dark:border-slate-700/70 dark:bg-slate-900/65"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <PlatformChip platform={item.platform} size="sm" />
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {item.tag}
                  </span>
                  <h4 className="mt-1 line-clamp-2 text-xs font-extrabold leading-snug text-slate-900 dark:text-white">
                    {item.title}
                  </h4>
                  <p
                    className="mt-0.5 truncate text-[10px] font-medium text-slate-400"
                    dir="ltr"
                    title={item.url}
                  >
                    {formatShortUrlPreview(item.url)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 border-t border-slate-200/60 pt-2.5 dark:border-slate-800">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-2.5 py-2 text-[11px] font-extrabold text-white transition hover:bg-indigo-500"
                >
                  <span>فتح مباشر</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl(item.title, item.url)}
                  title="نسخ الرابط"
                  aria-label={`نسخ رابط ${item.title}`}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenComposer([item.id])}
                  title="إنشاء منشور لهذه المنصة"
                  aria-label={`إنشاء منشور لـ ${item.title}`}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/12 text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

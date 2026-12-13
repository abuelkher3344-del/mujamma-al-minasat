import React, { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Clock,
  Copy,
  FileText,
  Hash,
  Image,
  Loader2,
  Send,
  Sparkles,
  Tag,
  Wand2,
} from 'lucide-react';
import {
  ASPECT_RATIO_OPTIONS,
  CONTENT_TYPE_OPTIONS,
  SCRIPT_TONE_OPTIONS,
} from '../../constants/presets';
import { useApp } from '../../context/appContextStore';
import { generateAIContentPackage } from '../../services/aiStudioService';
import {
  AIGeneratedPackage,
  AIVisualPrompt,
  AspectRatio,
  ContentType,
  ScriptTone,
} from '../../types';
import { SmartDropdown } from '../ui/SmartDropdown';
import { ThumbnailStudio } from './ThumbnailStudio';

export const AIStudioView: React.FC = () => {
  const {
    credentials,
    hasGeminiKey,
    openPublisherWithPrefill,
    addHashtagSet,
    addToast,
    setActiveTab,
  } = useApp();

  const [studioTab, setStudioTab] = useState<'script' | 'thumbnail'>('script');
  const [topic, setTopic] = useState('أفضل طريقة لإدارة ونشر المحتوى على 7 منصات بوقت قياسي');
  const [contentType, setContentType] = useState<ContentType>('long_video');
  const [tone, setTone] = useState<ScriptTone>('educational');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState<AIGeneratedPackage | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [thumbSeed, setThumbSeed] = useState<{
    key: number;
    headline?: string;
    subtitle?: string;
    ratio?: AspectRatio;
    prompt?: string;
  }>({ key: 0 });

  const handleGenerate = async () => {
    if (!topic.trim()) {
      addToast({
        type: 'warning',
        title: 'اكتب فكرة أو موضوع المحتوى أولاً',
      });
      return;
    }

    setIsGenerating(true);
    try {
      const pkg = await generateAIContentPackage({
        topic,
        contentType,
        tone,
        aspectRatio,
        geminiApiKey: credentials.geminiApiKey,
      });
      setGenerated(pkg);
      addToast({
        type: 'success',
        title:
          pkg.source === 'gemini'
            ? 'تم التوليد الذكي عبر Gemini API بنجاح'
            : 'تم توليد السكربت وحزمة الـ SEO بالمحرك الذكي المدمج',
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'تعذر الاتصال بـ Gemini API — تم التبديل للمحرك المدمج',
        message: error instanceof Error ? error.message : undefined,
      });
      const fallbackPkg = await generateAIContentPackage({
        topic,
        contentType,
        tone,
        aspectRatio,
      });
      setGenerated(fallbackPkg);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyText = (key: string, text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      addToast({ type: 'info', title: `تم نسخ ${label}` });
      window.setTimeout(() => setCopiedKey(null), 1800);
    });
  };

  const sendPackageToPublisher = () => {
    if (!generated) return;
    openPublisherWithPrefill({
      title: generated.platformTitles.youtube,
      caption: `${generated.script.hook}\n\n${generated.script.body}\n\n${generated.script.cta}`,
      contentType: generated.contentType,
      tone: generated.tone,
      aspectRatio: generated.aspectRatio,
      hashtags: generated.hashtags,
    });
    addToast({
      type: 'success',
      title: 'تم نقل السكربت والعنوان والوسوم إلى محرك النشر',
    });
  };

  const openPromptInThumbnailStudio = (vp: AIVisualPrompt) => {
    setThumbSeed((prev) => ({
      key: prev.key + 1,
      headline: generated?.platformTitles.tiktok || topic,
      subtitle: generated?.script.hook.slice(0, 64),
      ratio: vp.recommendedRatio,
      prompt: vp.promptEn,
    }));
    setStudioTab('thumbnail');
  };

  return (
    <div className="space-y-6">
      {/* Studio Header & Mode Switch */}
      <section className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                hasGeminiKey
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                  : 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {hasGeminiKey ? 'Gemini API متصل وجاهز' : 'المحرك الذكي المدمج نشط'}
            </span>
            {!hasGeminiKey && (
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="text-xs font-bold text-sky-600 hover:underline dark:text-sky-400"
              >
                ربط مفتاح Gemini API
              </button>
            )}
          </div>
          <h2 className="font-heading mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            استوديو الذكاء الاصطناعي والسكربت والأغلفة
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            حوّل أي فكرة إلى سكربت فيديو متكامل (Hook + صلب الموضوع + CTA)، عناوين SEO، وسوم عالية التفاعل، وغلاف مصمم باحترافية.
          </p>
        </div>

        <div className="inline-flex shrink-0 rounded-2xl bg-slate-200/75 p-1 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setStudioTab('script')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
              studioTab === 'script'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>كاتب السكربت والـ SEO</span>
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('thumbnail')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
              studioTab === 'thumbnail'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Image className="h-4 w-4" />
            <span>استوديو الصور المصغرة</span>
          </button>
        </div>
      </section>

      {studioTab === 'thumbnail' ? (
        <ThumbnailStudio
          key={thumbSeed.key}
          initialHeadline={thumbSeed.headline}
          initialSubtitle={thumbSeed.subtitle}
          initialRatio={thumbSeed.ratio}
          initialPrompt={thumbSeed.prompt}
        />
      ) : (
        <div className="space-y-6">
          {/* Prompt & Smart Dropdown Controls */}
          <section className="glass-panel space-y-4 rounded-3xl p-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                فكرة المحتوى أو الموضوع المطلوب كتابة السكربت له
              </label>
              <textarea
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="مثال: كيف تضاعف مبيعات متجرك الإلكتروني باستخدام الفيديوهات القصيرة..."
                className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <SmartDropdown
                label="نوع المحتوى"
                value={contentType}
                options={CONTENT_TYPE_OPTIONS.map((o) => ({
                  value: o.id,
                  label: o.label,
                  description: o.description,
                  badge: o.badge,
                }))}
                onChange={setContentType}
              />

              <SmartDropdown
                label="نبرة السكربت"
                value={tone}
                options={SCRIPT_TONE_OPTIONS.map((o) => ({
                  value: o.id,
                  label: o.label,
                  description: o.description,
                }))}
                onChange={setTone}
              />

              <SmartDropdown
                label="مقاس التصميم المقترح"
                value={aspectRatio}
                options={ASPECT_RATIO_OPTIONS.map((o) => ({
                  value: o.id,
                  label: o.label,
                  description: o.description,
                  badge: o.badge,
                }))}
                onChange={setAspectRatio}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0F2942] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-[#163A5F] disabled:opacity-65 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="h-4 w-4" />
                )}
                <span>
                  {isGenerating
                    ? 'جاري صياغة السكربت وحزمة الـ SEO...'
                    : 'توليد السكربت والعناوين والوسوم'}
                </span>
              </button>

              {generated && (
                <button
                  type="button"
                  onClick={sendPackageToPublisher}
                  className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-sky-500"
                >
                  <Send className="h-4 w-4" />
                  <span>إرسال مباشر لمحرك النشر</span>
                </button>
              )}
            </div>
          </section>

          {/* Generated Results */}
          {generated && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* Script Card */}
              <section className="glass-panel space-y-4 rounded-3xl p-5 xl:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-slate-800">
                  <div>
                    <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                      السكربت الاحترافي المقسّم
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400">
                        <Clock className="h-3.5 w-3.5" />
                        المدة التقديرية: {generated.script.estimatedDurationLabel}
                      </span>
                      <span>({generated.script.wordCount} كلمة)</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyText('fullScript', generated.script.fullScript, 'السكربت الكامل')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {copiedKey === 'fullScript' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>نسخ السكربت</span>
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl border border-amber-300/60 bg-amber-50/70 p-4 dark:border-amber-500/30 dark:bg-amber-950/25">
                    <span className="text-xs font-extrabold text-amber-800 dark:text-amber-300">
                      1. الجملة الخطافية (Hook — أول 3 ثوانٍ)
                    </span>
                    <p className="mt-1.5 text-sm font-bold leading-relaxed text-slate-900 dark:text-slate-100">
                      {generated.script.hook}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-700/70 dark:bg-slate-900/60">
                    <span className="text-xs font-extrabold text-sky-700 dark:text-sky-300">
                      2. صلب الموضوع والمحتوى القيمي
                    </span>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {generated.script.body}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-300/60 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/25">
                    <span className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                      3. الدعوة لاتخاذ إجراء (CTA)
                    </span>
                    <p className="mt-1.5 text-sm font-bold leading-relaxed text-slate-900 dark:text-slate-100">
                      {generated.script.cta}
                    </p>
                  </div>
                </div>

                {/* SEO Description */}
                <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-700/70 dark:bg-slate-900/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                      وصف يوتيوب المتوافق مع محركات البحث (SEO)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText('ytDesc', generated.seoDescription.youtube, 'وصف اليوتيوب')
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>نسخ الوصف</span>
                    </button>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {generated.seoDescription.youtube}
                  </p>
                </div>
              </section>

              {/* Titles, Tags & Visual Prompts Column */}
              <section className="space-y-5 xl:col-span-5">
                {/* Per-Platform Titles */}
                <div className="glass-panel rounded-3xl p-5">
                  <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                    عناوين مخصصة لكل منصة
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {(
                      [
                        { key: 'youtube', label: 'YouTube SEO', val: generated.platformTitles.youtube },
                        { key: 'tiktok', label: 'TikTok الخاطف', val: generated.platformTitles.tiktok },
                        { key: 'instagram', label: 'Instagram Reels', val: generated.platformTitles.instagram },
                        { key: 'facebook', label: 'Facebook Pages', val: generated.platformTitles.facebook },
                        { key: 'x', label: 'منصة X', val: generated.platformTitles.x },
                      ] as const
                    ).map((item) => (
                      <div
                        key={item.key}
                        className="flex items-start justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-700/70 dark:bg-slate-900/60"
                      >
                        <div className="min-w-0">
                          <span className="block text-[10px] font-extrabold text-sky-600 dark:text-sky-400">
                            {item.label}
                          </span>
                          <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                            {item.val}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(item.key, item.val, `عنوان ${item.label}`)}
                          className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-sky-600 dark:hover:bg-slate-800"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Keywords & Hashtags */}
                <div className="glass-panel rounded-3xl p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                      <Tag className="h-4 w-4 text-sky-600" />
                      <span>الكلمات المفتاحية والوسوم</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        addHashtagSet(
                          generated.topic.slice(0, 26),
                          'مولّد بالذكاء',
                          generated.hashtags,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-sky-500/12 px-2.5 py-1 text-[11px] font-bold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                      <span>حفظ في مجموعاتي</span>
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {generated.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-sky-500/12 px-2.5 py-1 text-xs font-bold text-sky-800 dark:text-sky-200"
                      >
                        <Hash className="h-3 w-3" />
                        {tag.replace(/^#/, '')}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                    {generated.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg bg-slate-200/70 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Visual Prompts for Cover Studio */}
                <div className="glass-panel rounded-3xl p-5">
                  <h3 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
                    مقترحات بصرية للصورة المصغرة والغلاف
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {generated.visualPrompts.map((vp) => (
                      <div
                        key={vp.id}
                        className="rounded-2xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-700/70 dark:bg-slate-900/60"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {vp.title}
                          </span>
                          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {vp.recommendedRatio}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {vp.promptAr}
                        </p>
                        <button
                          type="button"
                          onClick={() => openPromptInThumbnailStudio(vp)}
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#163A5F] dark:bg-sky-500 dark:text-slate-950"
                        >
                          <Image className="h-3.5 w-3.5" />
                          <span>فتح وتصميم هذا الغلاف الآن</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

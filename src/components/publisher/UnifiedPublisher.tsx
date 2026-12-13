import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Hash,
  ImagePlus,
  LayoutTemplate,
  Link2,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PLATFORM_ORDER, PLATFORM_SPECS } from '../../constants/platforms';
import {
  ASPECT_RATIO_OPTIONS,
  CONTENT_TYPE_OPTIONS,
  SANDBOX_SAMPLE_COVERS,
  SCRIPT_TONE_OPTIONS,
} from '../../constants/presets';
import { useApp } from '../../context/appContextStore';
import { getEffectivePlatformText, validatePostForPlatform } from '../../services/platformEngine';
import {
  AspectRatio,
  ContentType,
  MediaItem,
  PlatformId,
  PlatformOverride,
  ScriptTone,
} from '../../types';
import { PlatformIcon } from '../ui/BrandIcons';
import { SmartDropdown, SmartDropdownOption } from '../ui/SmartDropdown';
import { LiveDevicePreview } from './LiveDevicePreview';

export const UnifiedPublisher: React.FC = () => {
  const {
    activeAccount,
    mode,
    hashtagSets,
    templates,
    composerPrefill,
    clearComposerPrefill,
    addHashtagSet,
    publishOrSchedulePost,
    setActiveTab,
    addToast,
  } = useApp();

  const [contentType, setContentType] = useState<ContentType>(
    () => composerPrefill?.contentType ?? 'short_reel',
  );
  const [tone, setTone] = useState<ScriptTone>(() => composerPrefill?.tone ?? 'energetic');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(
    () => composerPrefill?.aspectRatio ?? '9:16',
  );
  const [selectedHashtagSetId, setSelectedHashtagSetId] = useState<string>(hashtagSets[0]?.id ?? '');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  const [title, setTitle] = useState(() => composerPrefill?.title ?? '');
  const [caption, setCaption] = useState(() => composerPrefill?.caption ?? '');
  const [linkUrl, setLinkUrl] = useState(() => composerPrefill?.linkUrl ?? '');
  const [hashtags, setHashtags] = useState<string[]>(
    () => composerPrefill?.hashtags ?? ['#صناعة_المحتوى', '#مُجمِّع_المنصات'],
  );
  const [tagDraft, setTagDraft] = useState('');

  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>(
    () => composerPrefill?.platforms ?? activeAccount.connectedPlatforms,
  );
  const [platformOverrides, setPlatformOverrides] = useState<
    Partial<Record<PlatformId, PlatformOverride>>
  >({});

  const [media, setMedia] = useState<MediaItem[]>([]);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | undefined>(
    () => composerPrefill?.thumbnailUrl ?? SANDBOX_SAMPLE_COVERS[1].url,
  );

  const [publishTiming, setPublishTiming] = useState<'now' | 'schedule'>(() =>
    composerPrefill?.scheduledFor ? 'schedule' : 'now',
  );
  const [scheduledFor, setScheduledFor] = useState<string>(() => {
    if (composerPrefill?.scheduledFor) return composerPrefill.scheduledFor;
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(19, 0, 0, 0);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}T19:00`;
  });

  const [simulateFailurePlatform, setSimulateFailurePlatform] = useState<PlatformId | null>(null);
  const [showOverrides, setShowOverrides] = useState(false);
  const [showSaveSetModal, setShowSaveSetModal] = useState(false);
  const [newSetName, setNewSetName] = useState('');

  const [isPublishing, setIsPublishing] = useState(false);
  const [stageByPlatform, setStageByPlatform] = useState<Partial<Record<PlatformId, string>>>({});

  // Clear one-shot prefill after mount so subsequent visits start clean
  useEffect(() => {
    if (composerPrefill) {
      clearComposerPrefill();
    }
  }, [composerPrefill, clearComposerPrefill]);

  const handleContentTypeChange = (nextType: ContentType) => {
    setContentType(nextType);
    if (nextType === 'long_video') setAspectRatio('16:9');
    else if (nextType === 'short_reel') setAspectRatio('9:16');
    else if (nextType === 'carousel') setAspectRatio('1:1');
  };

  const applyHashtagSet = (setId: string) => {
    setSelectedHashtagSetId(setId);
    const found = hashtagSets.find((s) => s.id === setId);
    if (!found) return;
    setHashtags((prev) => Array.from(new Set([...prev, ...found.tags])));
    addToast({
      type: 'info',
      title: `تم إدراج وسوم "${found.name}"`,
    });
  };

  const applyPostTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = templates.find((t) => t.id === tplId);
    if (!tpl) return;
    setContentType(tpl.contentType);
    setTone(tpl.tone);
    setAspectRatio(tpl.aspectRatio);
    setTitle(tpl.title);
    setCaption(`${tpl.caption}\n\n${tpl.cta}`);
    setHashtags(tpl.tags);
    setSelectedPlatforms(tpl.suggestedPlatforms);
    addToast({
      type: 'success',
      title: `تم تطبيق قالب "${tpl.name}"`,
    });
  };

  const handleAddTag = () => {
    const clean = tagDraft.trim().replace(/\s+/g, '_');
    if (!clean) return;
    const normalized = clean.startsWith('#') ? clean : `#${clean}`;
    if (!hashtags.includes(normalized)) {
      setHashtags((prev) => [...prev, normalized]);
    }
    setTagDraft('');
  };

  const handleSaveNewHashtagSet = () => {
    if (!newSetName.trim() || hashtags.length === 0) return;
    const created = addHashtagSet(newSetName, 'مخصص', hashtags);
    setSelectedHashtagSetId(created.id);
    setNewSetName('');
    setShowSaveSetModal(false);
  };

  const togglePlatform = (pid: PlatformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(pid) ? prev.filter((item) => item !== pid) : [...prev, pid],
    );
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const added: MediaItem[] = Array.from(files).map((file, idx) => {
      const objectUrl = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video/');
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      return {
        id: `media-${Date.now()}-${idx}`,
        name: file.name,
        kind: isVideo ? 'video' : 'image',
        url: objectUrl,
        sizeLabel: `${sizeMb} MB`,
      };
    });

    setMedia((prev) => [...prev, ...added]);
    const firstImage = added.find((item) => item.kind === 'image');
    if (firstImage) {
      setThumbnailUrl(firstImage.url);
    }
    event.target.value = '';
  };

  const handleThumbnailUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setThumbnailUrl(URL.createObjectURL(file));
    event.target.value = '';
  };

  const validationByPlatform = useMemo(() => {
    return selectedPlatforms.map((pid) => {
      const draftSlice = {
        title,
        caption,
        linkUrl,
        contentType,
        aspectRatio,
        media,
        hashtags,
        platformOverrides,
      };
      const spec = PLATFORM_SPECS[pid];
      const formatted = getEffectivePlatformText(draftSlice, pid);
      const result = validatePostForPlatform(draftSlice, pid);
      return {
        pid,
        spec,
        formatted,
        result,
        usageRatio: formatted.fullText.length / spec.captionLimit,
      };
    });
  }, [
    selectedPlatforms,
    title,
    caption,
    linkUrl,
    contentType,
    aspectRatio,
    media,
    hashtags,
    platformOverrides,
  ]);

  const handleSubmit = async () => {
    if (selectedPlatforms.length === 0) {
      addToast({
        type: 'warning',
        title: 'اختر منصة واحدة على الأقل للنشر',
      });
      return;
    }

    if (!title.trim() && !caption.trim() && media.length === 0) {
      addToast({
        type: 'warning',
        title: 'أدخل عنواناً أو نصاً أو وسائط قبل الإرسال',
      });
      return;
    }

    setIsPublishing(true);
    setStageByPlatform({});
    try {
      await publishOrSchedulePost(
        {
          accountId: activeAccount.id,
          title,
          caption,
          linkUrl,
          contentType,
          tone,
          aspectRatio,
          media,
          thumbnailUrl,
          hashtags,
          platforms: selectedPlatforms,
          platformOverrides,
          scheduledFor:
            publishTiming === 'schedule' ? new Date(scheduledFor).toISOString() : undefined,
        },
        {
          simulateFailurePlatform,
          onPlatformStage: (platform, stageLabel) => {
            setStageByPlatform((prev) => ({ ...prev, [platform]: stageLabel }));
          },
        },
      );
      setActiveTab('dashboard');
    } finally {
      setIsPublishing(false);
    }
  };

  const contentTypeOptions: SmartDropdownOption<ContentType>[] = CONTENT_TYPE_OPTIONS.map((o) => ({
    value: o.id,
    label: o.label,
    description: o.description,
    badge: o.badge,
  }));

  const toneOptions: SmartDropdownOption<ScriptTone>[] = SCRIPT_TONE_OPTIONS.map((o) => ({
    value: o.id,
    label: o.label,
    description: o.description,
  }));

  const ratioOptions: SmartDropdownOption<AspectRatio>[] = ASPECT_RATIO_OPTIONS.map((o) => ({
    value: o.id,
    label: o.label,
    description: o.description,
    badge: o.badge,
  }));

  const hashtagSetOptions: SmartDropdownOption<string>[] = hashtagSets.map((set) => ({
    value: set.id,
    label: set.name,
    description: set.tags.slice(0, 4).join(' '),
    badge: `${set.tags.length} وسم`,
    icon: <Hash className="h-4 w-4 text-sky-600 dark:text-sky-400" />,
  }));

  const templateOptions: SmartDropdownOption<string>[] = templates.map((tpl) => ({
    value: tpl.id,
    label: tpl.name,
    description: tpl.caption.slice(0, 72) + '...',
    badge: tpl.category,
    icon: <LayoutTemplate className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />,
  }));

  return (
    <div className="space-y-6">
      {/* Top Smart Dropdowns Studio Bar */}
      <section className="glass-panel rounded-3xl p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">
              محرك النشر الشامل والمعاينة الحية
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              صِغ محتواك مرة واحدة، خصص الإعدادات من القوائم الذكية، وانشره متناغماً عبر جميع المنصات.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('ai_studio')}
            className="inline-flex items-center gap-2 rounded-2xl border border-sky-500/35 bg-sky-500/12 px-4 py-2.5 text-xs font-extrabold text-sky-800 transition hover:bg-sky-500/20 dark:text-sky-200"
          >
            <Sparkles className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>كتابة السكربت وتصميم الغلاف بالذكاء الاصطناعي</span>
          </button>
        </div>

        {/* 5 Smart Interactive Dropdowns */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <SmartDropdown
            label="نوع المحتوى"
            value={contentType}
            options={contentTypeOptions}
            onChange={handleContentTypeChange}
          />

          <SmartDropdown
            label="نبرة السكربت والأسلوب"
            value={tone}
            options={toneOptions}
            onChange={setTone}
          />

          <SmartDropdown
            label="مقاس التصميم"
            value={aspectRatio}
            options={ratioOptions}
            onChange={setAspectRatio}
          />

          <SmartDropdown
            label="الوسوم المحفوظة"
            value={selectedHashtagSetId}
            options={hashtagSetOptions}
            onChange={applyHashtagSet}
            searchable
            footerAction={{
              label: '+ حفظ الوسوم الحالية كمجموعة',
              icon: <Plus className="h-3.5 w-3.5" />,
              onClick: () => setShowSaveSetModal(true),
            }}
          />

          <SmartDropdown
            label="قوالب النشر الجاهزة"
            value={selectedTemplateId}
            placeholder="اختر قالباً جاهزاً"
            options={templateOptions}
            onChange={applyPostTemplate}
            searchable
          />
        </div>
      </section>

      {/* Main Split Workspace: Composer + Live Device Preview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left/Right Composer Column */}
        <div className="space-y-5 xl:col-span-7">
          {/* Target Platforms Selector */}
          <section className="glass-panel rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                  المنصات المستهدفة ({selectedPlatforms.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  اختر منصة واحدة أو حدد الكل بنقرة واحدة مع فحص تلقائي للمتطلبات
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPlatforms(PLATFORM_ORDER)}
                  className="rounded-xl bg-sky-500/12 px-3 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"
                >
                  تحديد الكل
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPlatforms(['youtube', 'facebook', 'instagram', 'tiktok'])}
                  className="rounded-xl bg-slate-200/70 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                >
                  الأساسية فقط
                </button>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {PLATFORM_ORDER.map((pid) => {
                const spec = PLATFORM_SPECS[pid];
                const selected = selectedPlatforms.includes(pid);
                const supportsType = spec.supportedContentTypes.includes(contentType);
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => togglePlatform(pid)}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-2.5 text-right transition ${
                      selected
                        ? 'border-sky-500 bg-sky-500/10 text-slate-900 shadow-sm dark:bg-sky-400/15 dark:text-white'
                        : 'border-slate-200/80 bg-white/75 text-slate-600 hover:border-slate-300 dark:border-slate-700/70 dark:bg-slate-900/55 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${spec.badgeBgClass} ${spec.badgeTextClass}`}
                      >
                        <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-bold">{spec.nameAr}</span>
                        {!supportsType && (
                          <span className="block text-[9px] font-bold text-amber-600 dark:text-amber-400">
                            تنبيه نوع المحتوى
                          </span>
                        )}
                      </div>
                    </div>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-sky-500 bg-sky-500 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Text, Link & Smart Character Counters */}
          <section className="glass-panel space-y-4 rounded-3xl p-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                العنوان الرئيسي (يظهر بوضوح في يوتيوب وفيسبوك وتيك توك)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: 5 أسرار لمضاعفة انتشار محتواك العربي..."
                className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                نص المنشور / الوصف التفصيلي
              </label>
              <textarea
                rows={5}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="اكتب القصة أو الوصف أو السكربت التعريفي هنا..."
                className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
              />
            </div>

            {(contentType === 'link' || contentType === 'long_video' || contentType === 'text') && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                  <Link2 className="h-3.5 w-3.5 text-sky-600" />
                  <span>رابط مرفق (اختياري للمنشورات والفيديو، مطلوب لنوع رابط)</span>
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com/article"
                  className="w-full rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-2.5 text-left text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
                />
              </div>
            )}

            {/* Hashtags Input */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600 dark:text-slate-300">
                الوسوم (Hashtags)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagDraft}
                  onChange={(e) => setTagDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="أضف وسماً واضغط Enter..."
                  className="flex-1 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-bold text-white dark:bg-sky-500 dark:text-slate-950"
                >
                  إضافة
                </button>
              </div>
              {hashtags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full bg-sky-500/12 px-3 py-1 text-xs font-bold text-sky-800 dark:bg-sky-400/15 dark:text-sky-200"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => setHashtags((prev) => prev.filter((t) => t !== tag))}
                        aria-label={`إزالة ${tag}`}
                        className="text-sky-700 hover:text-rose-600 dark:text-sky-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Smart Per-Platform Character Counter & Validation */}
            {validationByPlatform.length > 0 && (
              <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  عداد الأحرف والتوافق الذكي لكل منصة:
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {validationByPlatform.map(({ pid, spec, formatted, result, usageRatio }) => (
                    <div
                      key={pid}
                      className="rounded-xl border border-slate-200/70 bg-white/85 px-3 py-2 dark:border-slate-700/70 dark:bg-slate-950/50"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                          <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                          {spec.nameAr}
                        </span>
                        <span
                          className={`font-extrabold ${
                            !result.valid
                              ? 'text-rose-600 dark:text-rose-400'
                              : usageRatio > 0.85
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {formatted.fullText.length} / {spec.captionLimit}
                        </span>
                      </div>

                      {result.errors.length > 0 && (
                        <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          <span>{result.errors[0]}</span>
                        </p>
                      )}
                      {result.errors.length === 0 && result.warnings.length > 0 && (
                        <p className="mt-1 text-[10px] text-amber-600 dark:text-amber-400">
                          {result.warnings[0]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Media & Thumbnail Studio Bar */}
          <section className="glass-panel space-y-4 rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                  الوسائط والصورة المصغرة (الغلاف)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ارفع فيديو أو صوراً متعددة (للكاروسيل)، أو اختر غلافاً تجريبياً فورياً
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-[#0F2942] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#163A5F] dark:bg-sky-500 dark:text-slate-950">
                  <Upload className="h-3.5 w-3.5" />
                  <span>رفع فيديو / صور</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handleMediaUpload}
                    className="hidden"
                  />
                </label>

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>غلاف مخصص</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Sample Sandbox Cover Presets */}
            <div className="flex flex-wrap gap-2">
              {SANDBOX_SAMPLE_COVERS.map((cover) => (
                <button
                  key={cover.id}
                  type="button"
                  onClick={() => {
                    setThumbnailUrl(cover.url);
                    setAspectRatio(cover.ratio);
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                    thumbnailUrl === cover.url
                      ? 'border-sky-500 bg-sky-500/12 text-sky-800 dark:text-sky-200'
                      : 'border-slate-200/80 bg-white/80 text-slate-600 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300'
                  }`}
                >
                  <img src={cover.url} alt="" className="h-6 w-8 rounded object-cover" />
                  <span>{cover.label}</span>
                </button>
              ))}
            </div>

            {/* Uploaded Media Chips */}
            {media.length > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {media.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/85 p-2.5 dark:border-slate-700 dark:bg-slate-900/60"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img
                        src={item.url}
                        alt={item.name}
                        className="h-10 w-10 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                          {item.name}
                        </span>
                        <span className="block text-[10px] text-slate-400">
                          {item.kind === 'video' ? 'فيديو' : 'صورة'} • {item.sizeLabel}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMedia((prev) => prev.filter((m) => m.id !== item.id))}
                      className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600"
                      aria-label="حذف الوسيط"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Per-Platform Custom Overrides Accordion */}
          <section className="glass-panel rounded-3xl p-4">
            <button
              type="button"
              onClick={() => setShowOverrides((prev) => !prev)}
              className="flex w-full items-center justify-between text-right text-xs font-extrabold text-slate-700 dark:text-slate-200"
            >
              <span>تخصيص نص منفرد لكل منصة (اختياري)</span>
              {showOverrides ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {showOverrides && (
              <div className="mt-4 space-y-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                {selectedPlatforms.map((pid) => {
                  const spec = PLATFORM_SPECS[pid];
                  const override = platformOverrides[pid] ?? {};
                  return (
                    <div key={pid} className="space-y-1.5 rounded-2xl bg-white/60 p-3 dark:bg-slate-900/50">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                        <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                        تخصيص {spec.nameAr}
                      </span>
                      <textarea
                        rows={2}
                        value={override.caption ?? ''}
                        onChange={(e) =>
                          setPlatformOverrides((prev) => ({
                            ...prev,
                            [pid]: { ...prev[pid], caption: e.target.value },
                          }))
                        }
                        placeholder={`اتركه فارغاً لاستخدام النص الموحد على ${spec.nameAr}...`}
                        className="w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Schedule & Submit Bar */}
          <section className="glass-panel space-y-4 rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-2xl bg-slate-200/70 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setPublishTiming('now')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    publishTiming === 'now'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  نشر فوري الآن
                </button>
                <button
                  type="button"
                  onClick={() => setPublishTiming('schedule')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    publishTiming === 'schedule'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  جدولة زمنية
                </button>
              </div>

              {mode === 'sandbox' && publishTiming === 'now' && (
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={simulateFailurePlatform !== null}
                    onChange={(e) =>
                      setSimulateFailurePlatform(
                        e.target.checked ? (selectedPlatforms[0] ?? 'tiktok') : null,
                      )
                    }
                    className="h-4 w-4 rounded accent-sky-600"
                  />
                  <span>محاكاة تعثر مؤقت لاختبار زر إعادة المحاولة</span>
                </label>
              )}
            </div>

            {publishTiming === 'schedule' && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="flex-1 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  أفضل وقت مقترح: 7:00 مساءً بتوقيت جمهورك
                </span>
              </div>
            )}

            {/* Live Stage Feedback during Publishing */}
            {isPublishing && Object.keys(stageByPlatform).length > 0 && (
              <div className="space-y-1.5 rounded-2xl border border-sky-200 bg-sky-50/80 p-3 dark:border-sky-500/30 dark:bg-sky-950/30">
                {selectedPlatforms.map((pid) => (
                  <div key={pid} className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      {PLATFORM_SPECS[pid].nameAr}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {stageByPlatform[pid] ?? 'في الانتظار...'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={isPublishing}
              onClick={handleSubmit}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#0F2942] px-6 py-4 text-base font-extrabold text-white shadow-xl shadow-slate-900/15 transition hover:bg-[#163A5F] disabled:opacity-65 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              {isPublishing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>جاري تنفيذ النشر الموحد...</span>
                </>
              ) : publishTiming === 'schedule' ? (
                <>
                  <CalendarClock className="h-5 w-5" />
                  <span>اعتماد وجدولة المنشور عبر {selectedPlatforms.length} منصات</span>
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  <span>نشر موحد الآن عبر {selectedPlatforms.length} منصات</span>
                </>
              )}
            </button>
          </section>
        </div>

        {/* Sticky Live Device Preview Column */}
        <div className="xl:col-span-5">
          <div className="xl:sticky xl:top-24">
            <LiveDevicePreview
              account={activeAccount}
              title={title}
              caption={caption}
              linkUrl={linkUrl}
              contentType={contentType}
              aspectRatio={aspectRatio}
              media={media}
              thumbnailUrl={thumbnailUrl}
              hashtags={hashtags}
              selectedPlatforms={selectedPlatforms}
              platformOverrides={platformOverrides}
            />
          </div>
        </div>
      </div>

      {/* Save Hashtag Set Modal */}
      {showSaveSetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="glass-card-strong w-full max-w-md rounded-3xl p-5 shadow-2xl">
            <h3 className="font-heading text-lg font-extrabold text-slate-900 dark:text-white">
              حفظ مجموعة وسوم جديدة
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              ستُحفظ الوسوم الحالية ({hashtags.length} وسم) في القائمة الذكية لإدراجها بنقرة واحدة مستقبلاً.
            </p>
            <input
              type="text"
              value={newSetName}
              onChange={(e) => setNewSetName(e.target.value)}
              placeholder="اسم المجموعة (مثال: إطلاق منتجات رمضان)"
              className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaveSetModal(false)}
                className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveNewHashtagSet}
                className="rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-bold text-white dark:bg-sky-500 dark:text-slate-950"
              >
                حفظ المجموعة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

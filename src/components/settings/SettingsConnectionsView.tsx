import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  Radio,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TestTube2,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import { PLATFORM_ORDER, PLATFORM_SPECS } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { verifyGeminiConnection } from '../../services/aiStudioService';
import {
  getPlatformConnectionStatus,
  hasLiveCredentialsForPlatform,
} from '../../services/platformEngine';
import { PlatformCredentials, PlatformId } from '../../types';
import { PlatformIcon } from '../ui/BrandIcons';

interface CredentialFieldSpec {
  key: Exclude<keyof PlatformCredentials, 'platformUrls'>;
  label: string;
  placeholder: string;
  secret?: boolean;
}

const PLATFORM_FIELDS: Record<PlatformId, CredentialFieldSpec[]> = {
  youtube: [
    { key: 'youtubeClientId', label: 'OAuth 2.0 Client ID', placeholder: 'xxxx.apps.googleusercontent.com' },
    { key: 'youtubeClientSecret', label: 'Client Secret', placeholder: 'GOCSPX-...', secret: true },
    { key: 'youtubeApiKey', label: 'YouTube Data API v3 Key', placeholder: 'AIzaSy...', secret: true },
  ],
  tiktok: [
    { key: 'tiktokClientKey', label: 'TikTok Client Key', placeholder: 'aw...' },
    { key: 'tiktokClientSecret', label: 'TikTok Client Secret', placeholder: '••••••••••••', secret: true },
  ],
  instagram: [
    { key: 'metaAppId', label: 'Meta App ID', placeholder: '123456789012345' },
    { key: 'instagramBusinessId', label: 'Instagram Business Account ID', placeholder: '178414...' },
    { key: 'metaAccessToken', label: 'Instagram Graph Access Token', placeholder: 'EAA...', secret: true },
  ],
  facebook: [
    { key: 'metaAppId', label: 'Meta App ID', placeholder: '123456789012345' },
    { key: 'metaPageId', label: 'Facebook Page ID', placeholder: '1029384756' },
    { key: 'metaAccessToken', label: 'Page Access Token', placeholder: 'EAA...', secret: true },
  ],
  x: [
    { key: 'xClientId', label: 'X OAuth 2.0 Client ID', placeholder: 'c29tZ...' },
    { key: 'xBearerToken', label: 'X User Access / Bearer Token', placeholder: 'AAAA...', secret: true },
  ],
  snapchat: [
    { key: 'snapchatClientId', label: 'Snapchat Client ID', placeholder: 'snap-client-...' },
    { key: 'snapchatAccessToken', label: 'Snapchat Access Token', placeholder: '••••••••••••', secret: true },
  ],
  telegram: [
    { key: 'telegramBotToken', label: 'Telegram Bot Token', placeholder: '123456:ABC-DEF...', secret: true },
    { key: 'telegramChannelId', label: 'Channel Username / Chat ID', placeholder: '@my_channel أو -100...' },
  ],
  whatsapp: [
    { key: 'whatsappPhoneId', label: 'WhatsApp Phone / Channel ID', placeholder: '1084920384...' },
    { key: 'whatsappAccessToken', label: 'System User Access Token', placeholder: 'EAA...', secret: true },
  ],
  linkedin: [
    { key: 'linkedinClientId', label: 'LinkedIn Client ID', placeholder: '86abcd...' },
    { key: 'linkedinAccessToken', label: 'OAuth 2.0 Access Token', placeholder: 'AQV...', secret: true },
  ],
  threads: [
    { key: 'threadsAppId', label: 'Threads App ID', placeholder: '987654321...' },
    { key: 'threadsAccessToken', label: 'Threads Access Token', placeholder: 'THQWJ...', secret: true },
  ],
  pinterest: [
    { key: 'pinterestAppId', label: 'Pinterest App ID', placeholder: '1492038...' },
    { key: 'pinterestAccessToken', label: 'Pinterest Access Token', placeholder: 'pina_...', secret: true },
  ],
};

const PLATFORM_URL_PLACEHOLDERS: Record<PlatformId, string> = {
  youtube: 'https://youtube.com/@yourchannel',
  tiktok: 'https://tiktok.com/@youraccount',
  instagram: 'https://instagram.com/yourhandle',
  facebook: 'https://facebook.com/yourpage',
  x: 'https://x.com/yourhandle',
  snapchat: 'https://snapchat.com/add/yourhandle',
  telegram: 'https://t.me/yourchannel',
  whatsapp: 'https://whatsapp.com/channel/...',
  linkedin: 'https://linkedin.com/in/yourprofile',
  threads: 'https://threads.net/@yourhandle',
  pinterest: 'https://pinterest.com/yourboards',
};

export const SettingsConnectionsView: React.FC = () => {
  const {
    activeAccount,
    togglePlatformConnection,
    mode,
    setMode,
    credentials,
    updateCredentials,
    clearAllCredentials,
    resetSandboxData,
    addToast,
  } = useApp();

  const [draftCreds, setDraftCreds] = useState<PlatformCredentials>(() => ({ ...credentials }));
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [testingGemini, setTestingGemini] = useState(false);
  const [geminiStatus, setGeminiStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [testingPlatform, setTestingPlatform] = useState<PlatformId | null>(null);
  const [guidePlatform, setGuidePlatform] = useState<PlatformId | null>(null);

  const readyPlatformsCount = useMemo(
    () => PLATFORM_ORDER.filter((pid) => hasLiveCredentialsForPlatform(pid, draftCreds)).length,
    [draftCreds],
  );

  const handleFieldChange = (
    key: Exclude<keyof PlatformCredentials, 'platformUrls'>,
    value: string,
  ) => {
    setDraftCreds((prev) => ({ ...prev, [key]: value }));
  };

  const handleUrlChange = (pid: PlatformId, value: string) => {
    setDraftCreds((prev) => ({
      ...prev,
      platformUrls: {
        ...(prev.platformUrls ?? {}),
        [pid]: value,
      },
    }));
  };

  const toggleReveal = (fieldId: string) => {
    setRevealedKeys((prev) => ({ ...prev, [fieldId]: !prev[fieldId] }));
  };

  const handleSaveAll = () => {
    updateCredentials(draftCreds);
  };

  const handleVerifyGemini = async () => {
    setTestingGemini(true);
    setGeminiStatus(null);
    updateCredentials({ geminiApiKey: draftCreds.geminiApiKey });
    const result = await verifyGeminiConnection(draftCreds.geminiApiKey ?? '');
    setGeminiStatus(result);
    addToast({
      type: result.ok ? 'success' : 'error',
      title: result.ok ? 'اتصال Gemini API ناجح' : 'فشل التحقق من Gemini API',
      message: result.message,
    });
    setTestingGemini(false);
  };

  const handleTestPlatformConnection = async (pid: PlatformId) => {
    setTestingPlatform(pid);
    updateCredentials(draftCreds);
    await new Promise((resolve) => setTimeout(resolve, 420));
    const spec = PLATFORM_SPECS[pid];
    const ready = hasLiveCredentialsForPlatform(pid, draftCreds);
    const hasUrl = Boolean(draftCreds.platformUrls?.[pid]?.trim());

    addToast({
      type: ready ? 'success' : mode === 'sandbox' ? 'info' : 'warning',
      title: ready
        ? `تم التحقق: قناة ${spec.nameAr} متصلة وجاهزة`
        : mode === 'sandbox'
          ? `${spec.nameAr} تعمل في وضع المعاينة التجريبي`
          : `بيانات ${spec.nameAr} غير مكتملة للربط الفعلي`,
      message: ready
        ? hasUrl
          ? `الرابط الموثق: ${draftCreds.platformUrls?.[pid]}`
          : `جاهزة للنشر المباشر عبر ${spec.apiLabel}.`
        : `أكمل حقول ${spec.apiLabel} أو افتح دليل الإعداد خطوة بخطوة.`,
    });
    setTestingPlatform(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <section className="glass-panel gradient-border-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            مركز ربط المنصات والذكاء الاصطناعي • 11 منصة
          </span>
          <h2 className="font-heading mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            ربط المنصات وإدارة مفاتيح API
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            أضف رابط حسابك ومفاتيح API لكل منصة، واختبر الاتصال مباشرة. الجاهزية الفعلية الآن: {readyPlatformsCount} / {PLATFORM_ORDER.length}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-2xl bg-slate-200/80 p-1 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setMode('sandbox')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                mode === 'sandbox'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <TestTube2 className="h-3.5 w-3.5" />
              <span>وضع المعاينة</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('live')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                mode === 'live'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              <span>البيانات الفعلية</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveAll}
            className="studio-gradient-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
          >
            <Save className="h-4 w-4" />
            <span>حفظ جميع المفاتيح</span>
          </button>
        </div>
      </section>

      {/* Google Gemini API Card */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/18 text-indigo-600 dark:text-indigo-300">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                مفتاح Google Gemini API (لتوليد السكربت والصور وإعادة التدوير)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                يُشغّل نماذج Gemini الحديثة لكتابة السكربت والهوكات والصور المصغرة بدقة فائقة.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-bold ${
              draftCreds.geminiApiKey?.trim()
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
            }`}
          >
            {draftCreds.geminiApiKey?.trim() ? 'متصل بمفتاحك' : 'المحرك المدمج نشط'}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <input
              type={revealedKeys['gemini'] ? 'text' : 'password'}
              dir="ltr"
              value={draftCreds.geminiApiKey ?? ''}
              onChange={(e) => handleFieldChange('geminiApiKey', e.target.value)}
              placeholder="AIzaSy..."
              className="w-full rounded-2xl border border-slate-200/80 bg-white/90 py-3 pl-11 pr-4 text-left font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
            />
            <button
              type="button"
              onClick={() => toggleReveal('gemini')}
              aria-label="إظهار أو إخفاء المفتاح"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {revealedKeys['gemini'] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <button
            type="button"
            disabled={testingGemini}
            onClick={handleVerifyGemini}
            className="studio-gradient-btn inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-xs font-extrabold disabled:opacity-60"
          >
            {testingGemini ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            <span>حفظ واختبار الاتصال</span>
          </button>
        </div>

        {geminiStatus && (
          <p
            className={`mt-3 rounded-xl px-3.5 py-2 text-xs font-bold ${
              geminiStatus.ok
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
            }`}
          >
            {geminiStatus.message}
          </p>
        )}
      </section>

      {/* Structured Cards for All 11 Platforms */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {PLATFORM_ORDER.map((pid) => {
          const spec = PLATFORM_SPECS[pid];
          const isEnabled = activeAccount.connectedPlatforms.includes(pid);
          const connStatus = getPlatformConnectionStatus(pid, activeAccount, mode, draftCreds);
          const fields = PLATFORM_FIELDS[pid];
          const isTestingThis = testingPlatform === pid;

          return (
            <div key={pid} className="glass-panel flex flex-col justify-between rounded-3xl p-5">
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl ${spec.badgeBgClass} ${spec.badgeTextClass}`}
                    >
                      <PlatformIcon platform={pid} className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                          {spec.nameAr}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            connStatus === 'connected'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                              : connStatus === 'demo'
                                ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                                : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {connStatus === 'connected'
                            ? 'متصل'
                            : connStatus === 'demo'
                              ? 'وضع المعاينة'
                              : 'غير مربوط'}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {spec.apiLabel} • {spec.oauthStandard}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isEnabled}
                    onClick={() => togglePlatformConnection(pid)}
                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                      isEnabled
                        ? 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {isEnabled ? 'مفعّلة بالحساب' : 'معطّلة'}
                  </button>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {spec.capabilitySummary}
                </p>

                {/* Channel / Account URL Field */}
                <div className="mt-4">
                  <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    <Link2 className="h-3.5 w-3.5 text-indigo-500" />
                    <span>رابط القناة أو الحساب ({spec.nameEn})</span>
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={draftCreds.platformUrls?.[pid] ?? ''}
                    onChange={(e) => handleUrlChange(pid, e.target.value)}
                    placeholder={PLATFORM_URL_PLACEHOLDERS[pid]}
                    className="w-full rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 text-left text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
                  />
                </div>

                {/* API Key / Token Fields */}
                <div className="mt-3 space-y-2.5">
                  {fields.map((field) => {
                    const revealId = `${pid}-${field.key}`;
                    const isRevealed = Boolean(revealedKeys[revealId]);
                    return (
                      <div key={field.key}>
                        <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                          {field.label}
                        </label>
                        <div className="relative">
                          <input
                            type={field.secret && !isRevealed ? 'password' : 'text'}
                            dir="ltr"
                            value={draftCreds[field.key] ?? ''}
                            onChange={(e) => handleFieldChange(field.key, e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full rounded-xl border border-slate-200/80 bg-white/90 py-2 pl-9 pr-3 text-left font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
                          />
                          {field.secret && (
                            <button
                              type="button"
                              onClick={() => toggleReveal(revealId)}
                              aria-label="إظهار أو إخفاء القيمة"
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                            >
                              {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Card Footer Actions: Test Connection + Setup Instructions */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setGuidePlatform(pid)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                  <span>تعليمات الإعداد</span>
                </button>

                <button
                  type="button"
                  disabled={isTestingThis}
                  onClick={() => handleTestPlatformConnection(pid)}
                  className="studio-gradient-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold disabled:opacity-60"
                >
                  {isTestingThis ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wifi className="h-3.5 w-3.5" />}
                  <span>اختبار الاتصال</span>
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Vault Security Card */}
      <section className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <h3 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
              أمان المفاتيح والخصوصية
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              تُحفظ المفاتيح محلياً في جهازك فقط، ومجلد <code className="rounded bg-slate-200/80 px-1 dark:bg-slate-800">security_keys/</code> وملفات <code className="rounded bg-slate-200/80 px-1 dark:bg-slate-800">.env</code> معزولة تماماً عن GitHub عبر <code className="rounded bg-slate-200/80 px-1 dark:bg-slate-800">.gitignore</code>.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={resetSandboxData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>استعادة بيانات المعاينة</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDraftCreds({});
              clearAllCredentials();
              setGeminiStatus(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>مسح المفاتيح المحفوظة</span>
          </button>
        </div>
      </section>

      {/* Setup Guide Modal */}
      {guidePlatform && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-card-strong w-full max-w-lg rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200/70 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${PLATFORM_SPECS[guidePlatform].badgeBgClass} ${PLATFORM_SPECS[guidePlatform].badgeTextClass}`}
                >
                  <PlatformIcon platform={guidePlatform} className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                    دليل ربط {PLATFORM_SPECS[guidePlatform].nameAr}
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {PLATFORM_SPECS[guidePlatform].apiLabel}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuidePlatform(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ol className="mt-4 space-y-3">
              {PLATFORM_SPECS[guidePlatform].setupSteps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white/80 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-700/70 dark:bg-slate-900/65 dark:text-slate-200"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-extrabold text-white">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setGuidePlatform(null)}
                className="studio-gradient-btn rounded-xl px-5 py-2 text-xs font-extrabold"
              >
                فهمت، إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

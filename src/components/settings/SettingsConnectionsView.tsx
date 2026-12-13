import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Radio,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TestTube2,
  Trash2,
} from 'lucide-react';
import { PLATFORM_ORDER, PLATFORM_SPECS } from '../../constants/platforms';
import { useApp } from '../../context/appContextStore';
import { verifyGeminiConnection } from '../../services/aiStudioService';
import { hasLiveCredentialsForPlatform } from '../../services/platformEngine';
import { PlatformCredentials, PlatformId } from '../../types';
import { PlatformIcon } from '../ui/BrandIcons';

interface CredentialFieldSpec {
  key: keyof PlatformCredentials;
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
  facebook: [
    { key: 'metaAppId', label: 'Meta App ID', placeholder: '123456789012345' },
    { key: 'metaAppSecret', label: 'Meta App Secret', placeholder: '••••••••••••', secret: true },
    { key: 'metaPageId', label: 'Facebook Page ID', placeholder: '1029384756' },
    { key: 'metaAccessToken', label: 'Page Access Token', placeholder: 'EAA...', secret: true },
  ],
  instagram: [
    { key: 'metaAppId', label: 'Meta App ID (مشترك مع فيسبوك)', placeholder: '123456789012345' },
    { key: 'instagramBusinessId', label: 'Instagram Business Account ID', placeholder: '178414...' },
    { key: 'metaAccessToken', label: 'Instagram Graph Access Token', placeholder: 'EAA...', secret: true },
  ],
  tiktok: [
    { key: 'tiktokClientKey', label: 'TikTok Client Key', placeholder: 'aw...' },
    { key: 'tiktokClientSecret', label: 'TikTok Client Secret', placeholder: '••••••••••••', secret: true },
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

  const readyPlatformsCount = useMemo(
    () =>
      PLATFORM_ORDER.filter((pid) => hasLiveCredentialsForPlatform(pid, draftCreds)).length,
    [draftCreds],
  );

  const handleFieldChange = (key: keyof PlatformCredentials, value: string) => {
    setDraftCreds((prev) => ({ ...prev, [key]: value }));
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

  const handleCheckPlatformReadiness = (pid: PlatformId) => {
    updateCredentials(draftCreds);
    const spec = PLATFORM_SPECS[pid];
    const ready = hasLiveCredentialsForPlatform(pid, draftCreds);
    addToast({
      type: ready ? 'success' : 'warning',
      title: ready
        ? `مفاتيح ${spec.nameAr} مكتملة وجاهزة لوضع Live Mode`
        : `مفاتيح ${spec.nameAr} غير مكتملة بعد`,
      message: ready
        ? `يمكنك الآن التبديل إلى Live Mode والنشر مباشرة عبر ${spec.apiLabel}.`
        : `أكمل الحقول المطلوبة لـ ${spec.apiLabel} أو استخدم Sandbox Mode للاختبار الفوري.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <section className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/12 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            تخزين محلي آمن • جاهز لـ OAuth 2.0
          </span>
          <h2 className="font-heading mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            ربط المنصات وإعدادات مفاتيح API
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            أدخل مفاتيح المطورين لكل منصة ومفتاح Gemini API لتفعيل النشر الحقيقي والتوليد الذكي. الجاهزية الحالية: {readyPlatformsCount} / {PLATFORM_ORDER.length} منصات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-2xl bg-slate-200/75 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setMode('sandbox')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                mode === 'sandbox'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <TestTube2 className="h-3.5 w-3.5 text-sky-600" />
              <span>Sandbox Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('live')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                mode === 'live'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Radio className="h-3.5 w-3.5 text-emerald-600" />
              <span>Live Mode</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveAll}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#0F2942] px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:bg-[#163A5F] dark:bg-sky-500 dark:text-slate-950"
          >
            <Save className="h-4 w-4" />
            <span>حفظ جميع الإعدادات</span>
          </button>
        </div>
      </section>

      {/* Google Gemini API Card */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                مفتاح Google Gemini API (لاستوديو الذكاء الاصطناعي والصور)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                يُشغّل كاتب السكربت الاحترافي، تحسين الـ SEO، وتوليد خلفيات الأغلفة مباشرة عبر نماذج Gemini الحديثة.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-bold ${
              draftCreds.geminiApiKey?.trim()
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {draftCreds.geminiApiKey?.trim() ? 'مفتاح مضاف' : 'يعمل بالمحرك المدمج'}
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
              className="w-full rounded-2xl border border-slate-200/80 bg-white/90 py-3 pl-11 pr-4 text-left text-sm font-mono text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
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
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-600 px-5 py-3 text-xs font-extrabold text-white transition hover:bg-sky-500 disabled:opacity-60"
          >
            {testingGemini ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span>حفظ واختبار اتصال Gemini</span>
          </button>
        </div>

        {geminiStatus && (
          <p
            className={`mt-3 rounded-xl px-3.5 py-2 text-xs font-bold ${
              geminiStatus.ok
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
            }`}
          >
            {geminiStatus.message}
          </p>
        )}
      </section>

      {/* 7 Social Platform Connector Cards */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {PLATFORM_ORDER.map((pid) => {
          const spec = PLATFORM_SPECS[pid];
          const isEnabled = activeAccount.connectedPlatforms.includes(pid);
          const hasCreds = hasLiveCredentialsForPlatform(pid, draftCreds);
          const fields = PLATFORM_FIELDS[pid];

          return (
            <div
              key={pid}
              className="glass-panel flex flex-col justify-between rounded-3xl p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-2xl ${spec.badgeBgClass} ${spec.badgeTextClass}`}
                    >
                      <PlatformIcon platform={pid} className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-heading text-base font-extrabold text-slate-900 dark:text-white">
                          {spec.nameAr}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            hasCreds
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {hasCreds ? 'مفاتيح مكتملة' : 'بانتظار المفاتيح'}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {spec.apiLabel} • {spec.oauthStandard}
                      </span>
                    </div>
                  </div>

                  {/* Enable/Disable Switch for Active Account */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isEnabled}
                    onClick={() => togglePlatformConnection(pid)}
                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                      isEnabled
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {isEnabled ? 'مفعّلة بالحساب' : 'معطّلة'}
                  </button>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {spec.capabilitySummary}
                </p>

                <div className="mt-4 space-y-2.5">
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
                            className="w-full rounded-xl border border-slate-200/80 bg-white/90 py-2 pl-9 pr-3 text-left font-mono text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900/75 dark:text-white"
                          />
                          {field.secret && (
                            <button
                              type="button"
                              onClick={() => toggleReveal(revealId)}
                              aria-label="إظهار أو إخفاء القيمة"
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                            >
                              {isRevealed ? (
                                <EyeOff className="h-3.5 w-3.5" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  الحساب النشط: {activeAccount.name}
                </span>
                <button
                  type="button"
                  onClick={() => handleCheckPlatformReadiness(pid)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/5 px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-500/15 dark:bg-slate-800 dark:text-sky-300"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>حفظ وفحص الجاهزية</span>
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Security & Vault Management */}
      <section className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <h3 className="font-heading text-sm font-extrabold text-slate-900 dark:text-white">
              أمان المفاتيح والخصوصية
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              جميع المفاتيح المدخلة هنا تُخزَّن محلياً في متصفحك فقط، ومجلد <code className="rounded bg-slate-200/80 px-1 dark:bg-slate-800">security_keys/</code> وملفات <code className="rounded bg-slate-200/80 px-1 dark:bg-slate-800">.env</code> معزولة تماماً عن GitHub عبر <code className="rounded bg-slate-200/80 px-1 dark:bg-slate-800">.gitignore</code>.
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
            <span>استعادة بيانات المحاكاة</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDraftCreds({});
              clearAllCredentials();
              setGeminiStatus(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>مسح المفاتيح المحفوظة</span>
          </button>
        </div>
      </section>
    </div>
  );
};

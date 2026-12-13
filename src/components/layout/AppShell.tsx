import React, { useMemo } from 'react';
import {
  CalendarDays,
  LayoutDashboard,
  Moon,
  PlusCircle,
  Radio,
  Send,
  Settings,
  Sparkles,
  Sun,
  TestTube2,
} from 'lucide-react';
import { useApp } from '../../context/appContextStore';
import { AppMode, NavTab } from '../../types';
import { AppBrandLogo } from '../ui/BrandIcons';
import { SmartDropdown, SmartDropdownOption } from '../ui/SmartDropdown';

interface NavItem {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  badge?: string;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    accounts,
    activeAccount,
    setActiveAccountId,
    mode,
    setMode,
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
    activeAccountPosts,
  } = useApp();

  const failedCount = useMemo(
    () => activeAccountPosts.filter((p) => p.status === 'failed').length,
    [activeAccountPosts],
  );

  const scheduledCount = useMemo(
    () => activeAccountPosts.filter((p) => p.status === 'scheduled').length,
    [activeAccountPosts],
  );

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'لوحة المتابعة الموحدة',
      shortLabel: 'المتابعة',
      icon: <LayoutDashboard className="h-5 w-5" />,
      badge: failedCount > 0 ? `${failedCount} تنبيه` : undefined,
    },
    {
      id: 'publisher',
      label: 'محرك النشر والمعاينة',
      shortLabel: 'نشر جديد',
      icon: <Send className="h-5 w-5" />,
    },
    {
      id: 'calendar',
      label: 'تقويم الجدولة البصري',
      shortLabel: 'التقويم',
      icon: <CalendarDays className="h-5 w-5" />,
      badge: scheduledCount > 0 ? `${scheduledCount}` : undefined,
    },
    {
      id: 'ai_studio',
      label: 'استوديو الذكاء والصور',
      shortLabel: 'الاستوديو',
      icon: <Sparkles className="h-5 w-5" />,
      badge: 'AI',
    },
    {
      id: 'settings',
      label: 'ربط المنصات والإعدادات',
      shortLabel: 'الإعدادات',
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  const accountOptions: SmartDropdownOption<string>[] = useMemo(
    () =>
      accounts.map((acc) => ({
        value: acc.id,
        label: acc.name,
        description: `${acc.handle} • ${acc.connectedPlatforms.length} منصات نشطة`,
        badge: `${(acc.followersCount / 1000).toFixed(1)}K`,
        icon: (
          <span
            className="flex h-7 w-7 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-sm"
            style={{ backgroundColor: acc.accentColor }}
          >
            {acc.avatarInitials}
          </span>
        ),
      })),
    [accounts],
  );

  const modeOptions: SmartDropdownOption<AppMode>[] = [
    {
      value: 'sandbox',
      label: 'وضع المحاكاة (Sandbox)',
      description: 'تجربة فورية متكاملة لاختبار النشر والجدولة دون مفاتيح حقيقية',
      badge: 'نشط الآن',
      badgeClass: 'bg-sky-500/15 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300',
      icon: <TestTube2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />,
    },
    {
      value: 'live',
      label: 'وضع التشغيل الحقيقي (Live)',
      description: 'النشر الفعلي عبر OAuth 2.0 ومفاتيح API الموثقة من الإعدادات',
      badge: 'API',
      badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300',
      icon: <Radio className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />,
    },
  ];

  return (
    <div className="min-h-screen pb-20 lg:flex lg:pb-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:justify-between lg:border-l lg:border-slate-200/70 lg:bg-white/65 lg:p-5 lg:backdrop-blur-xl dark:lg:border-slate-800/80 dark:lg:bg-slate-950/60">
        <div>
          <div className="flex items-center gap-3 px-2 py-2">
            <AppBrandLogo className="h-11 w-11 shrink-0 shadow-md rounded-2xl" />
            <div className="min-w-0">
              <h1 className="font-heading truncate text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                مُجمِّع المنصات
              </h1>
              <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Mujamma Al-Minasat
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('publisher')}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F2942] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-[#163A5F] active:scale-[0.99] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
          >
            <PlusCircle className="h-5 w-5" />
            <span>إنشاء ونشر محتوى</span>
          </button>

          <nav className="mt-6 space-y-1.5" aria-label="التنقل الرئيسي">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-sm font-bold transition ${
                    active
                      ? 'bg-sky-500/12 text-[#0F2942] shadow-sm ring-1 ring-sky-500/25 dark:bg-sky-400/15 dark:text-sky-100'
                      : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={active ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.id === 'dashboard' && failedCount > 0
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              جاهزية الحزمة
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              PWA Ready
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            واجهة عربية موحدة للنشر عبر 7 منصات مع معاينة حية وجدولة ذكية.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Glass Header with Top Smart Dropdowns */}
        <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 px-4 py-3 backdrop-blur-xl sm:px-6 dark:border-slate-800/80 dark:bg-slate-950/75">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            {/* Mobile Brand */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <AppBrandLogo className="h-9 w-9 rounded-xl" />
              <div>
                <span className="font-heading block text-sm font-extrabold text-slate-900 dark:text-white">
                  مُجمِّع المنصات
                </span>
                <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                  إدارة المحتوى الموحدة
                </span>
              </div>
            </div>

            {/* Smart Top Switchers */}
            <div className="flex flex-1 flex-wrap items-center gap-2.5 sm:gap-3 lg:flex-initial">
              <div className="min-w-[215px] flex-1 sm:w-64 sm:flex-initial">
                <SmartDropdown
                  value={activeAccount.id}
                  options={accountOptions}
                  onChange={setActiveAccountId}
                  searchable
                  menuWidthClass="min-w-[270px] w-full"
                />
              </div>

              <div className="min-w-[195px] flex-1 sm:w-56 sm:flex-initial">
                <SmartDropdown
                  value={mode}
                  options={modeOptions}
                  onChange={setMode}
                  menuWidthClass="min-w-[280px] w-full"
                />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
                title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200/80 bg-white/90 text-slate-700 shadow-sm transition hover:border-sky-400/60 hover:text-sky-600 dark:border-slate-700/70 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:text-sky-400"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('publisher')}
                className="hidden items-center gap-2 rounded-2xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-sky-500 sm:flex lg:hidden"
              >
                <PlusCircle className="h-4 w-4" />
                <span>منشور جديد</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="شريط التنقل للجوال"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200/80 bg-white/90 px-1 py-1.5 backdrop-blur-xl lg:hidden dark:border-slate-800 dark:bg-slate-950/90"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition ${
                active
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.shortLabel}</span>
              {item.id === 'dashboard' && failedCount > 0 && (
                <span className="absolute right-3 top-1 h-2 w-2 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

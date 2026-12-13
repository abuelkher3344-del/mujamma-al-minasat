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
import { NavTab } from '../../types';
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
      label: 'الإنشاء والتوزيع الموحد',
      shortLabel: 'النشر',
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
      badge: 'Pro',
    },
    {
      id: 'settings',
      label: 'ربط المنصات والإعدادات',
      shortLabel: 'الربط',
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  const accountOptions: SmartDropdownOption<string>[] = useMemo(
    () =>
      accounts.map((acc) => ({
        value: acc.id,
        label: acc.name,
        description: `${acc.handle} • ${acc.connectedPlatforms.length} منصات مفعّلة`,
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

  return (
    <div className="min-h-screen pb-20 lg:flex lg:pb-0">
      {/* Desktop Studio Pro Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:justify-between lg:border-l lg:border-slate-200/70 lg:bg-white/75 lg:p-5 lg:backdrop-blur-2xl dark:lg:border-slate-800/80 dark:lg:bg-[#090F1E]/85">
        <div>
          <div className="flex items-center gap-3 px-2 py-2">
            <AppBrandLogo className="h-11 w-11 shrink-0 rounded-2xl shadow-lg shadow-indigo-500/20" />
            <div className="min-w-0">
              <h1 className="font-heading truncate text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                مُجمِّع المنصات
              </h1>
              <p className="truncate text-[11px] font-semibold text-indigo-600 dark:text-emerald-400">
                Studio Pro • 11 Platforms
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('publisher')}
            className="studio-gradient-btn mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold"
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
                      ? 'bg-gradient-to-l from-indigo-500/18 to-emerald-500/10 text-slate-900 ring-1 ring-indigo-500/35 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={active ? 'text-indigo-600 dark:text-emerald-400' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.id === 'dashboard' && failedCount > 0
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                          : item.id === 'ai_studio'
                            ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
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

        <div className="glass-panel gradient-border-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              جاهزية التوزيع
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-300">
              {activeAccount.connectedPlatforms.length} / 11 نشطة
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            واجهة Studio Pro عربية متكاملة لنشر الفيديو القصير والمنشورات عبر 11 منصة.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur-2xl sm:px-6 dark:border-slate-800/80 dark:bg-[#070B14]/85">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            {/* Mobile Brand */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <AppBrandLogo className="h-9 w-9 rounded-xl" />
              <div>
                <span className="font-heading block text-sm font-extrabold text-slate-900 dark:text-white">
                  مُجمِّع المنصات
                </span>
                <span className="block text-[10px] font-bold text-indigo-600 dark:text-emerald-400">
                  Studio Pro
                </span>
              </div>
            </div>

            {/* Account Dropdown + Demo/Live Toggle Pill */}
            <div className="flex flex-1 flex-wrap items-center gap-2.5 sm:gap-3 lg:flex-initial">
              <div className="min-w-[205px] flex-1 sm:w-64 sm:flex-initial">
                <SmartDropdown
                  value={activeAccount.id}
                  options={accountOptions}
                  onChange={setActiveAccountId}
                  searchable
                  menuWidthClass="min-w-[270px] w-full"
                />
              </div>

              {/* Explicit Demo Mode vs Live Mode Pill */}
              <div
                role="group"
                aria-label="تبديل وضع التشغيل"
                className="inline-flex items-center rounded-2xl border border-slate-200/80 bg-slate-100/90 p-1 dark:border-slate-700/80 dark:bg-slate-900/90"
              >
                <button
                  type="button"
                  onClick={() => setMode('sandbox')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    mode === 'sandbox'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <TestTube2 className="h-3.5 w-3.5" />
                  <span>وضع المعاينة التجريبي</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('live')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    mode === 'live'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Radio className="h-3.5 w-3.5" />
                  <span>البيانات الفعلية</span>
                </button>
              </div>
            </div>

            {/* Theme Switcher & Quick Action */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-indigo-400 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" />
                    <span className="hidden sm:inline">فاتح</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-indigo-600" />
                    <span className="hidden sm:inline">داكن</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('publisher')}
                className="studio-gradient-btn hidden items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold sm:flex lg:hidden"
              >
                <PlusCircle className="h-4 w-4" />
                <span>منشور جديد</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="شريط التنقل للجوال"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200/80 bg-white/95 px-1 py-1.5 backdrop-blur-2xl lg:hidden dark:border-slate-800 dark:bg-[#070B14]/95"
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
                  ? 'text-indigo-600 dark:text-emerald-400'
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

import React from 'react';
import {
  CheckSquare,
  LayoutDashboard,
  Moon,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';
import { ActiveRoute } from '@/src/types';

interface LayoutProps {
  children: React.ReactNode;
  onOpenQuickAdd: () => void;
}

const ROUTE_TITLES: Record<ActiveRoute, string> = {
  dashboard: 'Tổng quan',
  tasks: 'Công việc',
  settings: 'Cài đặt',
};

export const Layout: React.FC<LayoutProps> = ({ children, onOpenQuickAdd }) => {
  const activeRoute = useLifeOSStore((s) => s.activeRoute);
  const setActiveRoute = useLifeOSStore((s) => s.setActiveRoute);
  const tasks = useLifeOSStore((s) => s.tasks);
  const theme = useLifeOSStore((s) => s.settings.theme);
  const setTheme = useLifeOSStore((s) => s.setTheme);

  const openTasksCount = tasks.filter((t) => t.status !== 'done').length;
  const inboxCount = tasks.filter((t) => t.status === 'inbox').length;

  const isDarkActive =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const toggleQuickTheme = () => {
    setTheme(isDarkActive ? 'light' : 'dark');
  };

  const navItems: {
    id: ActiveRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'tasks', label: 'Công việc', icon: CheckSquare, count: openTasksCount },
    { id: 'settings', label: 'Cài đặt', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Điều hướng chính"
          className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-slate-900 lg:flex"
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <button
                type="button"
                onClick={() => setActiveRoute('dashboard')}
                className="text-left text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md dark:text-slate-100"
              >
                LifeOS
              </button>
              <button
                type="button"
                onClick={toggleQuickTheme}
                aria-label={isDarkActive ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                {isDarkActive ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenQuickAdd}
              className="flex w-full items-center justify-between rounded-lg bg-indigo-600 px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
                <Plus className="h-4 w-4" />
                <span>Thêm nhanh</span>
              </span>
              <kbd className="font-mono text-[11px] font-medium text-indigo-100">
                ⌘K
              </kbd>
            </button>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveRoute(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      active
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div className="flex items-center justify-between px-2">
              <span>Inbox chờ xử lý</span>
              <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
                {inboxCount}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between px-2">
              <span>Múi giờ</span>
              <span className="tabular-nums">GMT+7</span>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 lg:h-14 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap lg:hidden dark:text-slate-100">
                LifeOS
              </span>
              <span className="text-slate-300 lg:hidden dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <h1 className="truncate text-sm font-semibold text-slate-700 lg:text-base lg:text-slate-900 dark:text-slate-200">
                {ROUTE_TITLES[activeRoute]}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleQuickTheme}
                aria-label={isDarkActive ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                {isDarkActive ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onOpenQuickAdd}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap shrink-0 lg:hidden"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm nhanh</span>
              </button>
              <button
                type="button"
                onClick={onOpenQuickAdd}
                className="hidden h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap shrink-0 lg:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Plus className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Thêm nhanh</span>
                <span className="font-mono text-[11px] text-slate-400">Ctrl+K</span>
              </button>
            </div>
          </header>

          {/* Page Content */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar (height 56px <= 15% mobile viewport) */}
      <nav
        aria-label="Điều hướng di động"
        className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-slate-200 bg-white/95 px-2 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveRoute(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[44px] min-w-[68px] flex-col items-center justify-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                active
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

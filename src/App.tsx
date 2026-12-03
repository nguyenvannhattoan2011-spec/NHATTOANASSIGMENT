import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { Layout } from '@/src/components/Layout';
import { OnboardingModal } from '@/src/components/OnboardingModal';
import { QuickAddModal } from '@/src/components/QuickAddModal';
import { DashboardView } from '@/src/features/dashboard/DashboardView';
import { SettingsView } from '@/src/features/settings/SettingsView';
import { TasksView } from '@/src/features/tasks/TasksView';
import { useThemeSync } from '@/src/hooks/useThemeSync';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';

export default function App() {
  useThemeSync();

  const activeRoute = useLifeOSStore((s) => s.activeRoute);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddTab, setQuickAddTab] = useState<'task' | 'expense' | 'note'>('task');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const openQuickAdd = useCallback((tab: 'task' | 'expense' | 'note' = 'task') => {
    setQuickAddTab(tab);
    setQuickAddOpen(true);
  }, []);

  // Phím tắt toàn cục Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickAddTab('task');
        setQuickAddOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <ErrorBoundary fallbackTitle="Không thể khởi chạy LifeOS">
      <Layout onOpenQuickAdd={() => openQuickAdd('task')}>
        {activeRoute === 'dashboard' && (
          <ErrorBoundary fallbackTitle="Lỗi hiển thị Tổng quan">
            <DashboardView
              onOpenQuickAdd={openQuickAdd}
              onOpenOnboarding={() => setOnboardingOpen(true)}
            />
          </ErrorBoundary>
        )}

        {activeRoute === 'tasks' && (
          <ErrorBoundary fallbackTitle="Lỗi hiển thị Công việc">
            <TasksView
              onOpenQuickAdd={() => openQuickAdd('task')}
              onNotify={notify}
            />
          </ErrorBoundary>
        )}

        {activeRoute === 'settings' && (
          <ErrorBoundary fallbackTitle="Lỗi hiển thị Cài đặt">
            <SettingsView
              onOpenOnboarding={() => setOnboardingOpen(true)}
              onNotify={notify}
            />
          </ErrorBoundary>
        )}
      </Layout>

      <QuickAddModal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        defaultTab={quickAddTab}
        onNotify={notify}
      />

      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onNotify={notify}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:border-slate-700 dark:bg-slate-800 lg:bottom-6"
        >
          {toastMessage}
        </div>
      )}
    </ErrorBoundary>
  );
}

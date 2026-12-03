import React, { useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';
import { ThemeMode, WeekStartDay } from '@/src/types';

interface SettingsViewProps {
  onOpenOnboarding: () => void;
  onNotify: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  onOpenOnboarding,
  onNotify,
}) => {
  const settings = useLifeOSStore((s) => s.settings);
  const transactions = useLifeOSStore((s) => s.transactions);
  const wallets = useLifeOSStore((s) => s.wallets);
  const updateSettings = useLifeOSStore((s) => s.updateSettings);
  const setTheme = useLifeOSStore((s) => s.setTheme);
  const loadSeedData = useLifeOSStore((s) => s.loadSeedData);
  const clearSeedAndReset = useLifeOSStore((s) => s.clearSeedAndReset);
  const exportBackupJSON = useLifeOSStore((s) => s.exportBackupJSON);
  const importBackupJSON = useLifeOSStore((s) => s.importBackupJSON);

  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    const json = exportBackupJSON();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeos-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Đã tải xuống tệp sao lưu JSON');
  };

  const handleExportFinanceCSV = () => {
    const walletMap = new Map(wallets.map((w) => [w.id, w.name]));
    const header = ['Ngày', 'Loại', 'Danh mục', 'Ví', 'Số tiền (VND)', 'Ghi chú'];
    const rows = transactions.map((t) => [
      t.date,
      t.type === 'income' ? 'Thu nhập' : t.type === 'expense' ? 'Chi tiêu' : 'Chuyển ví',
      t.categoryName,
      walletMap.get(t.walletId) ?? '',
      t.amount.toString(),
      `"${(t.note || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeos-tai-chinh-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Đã xuất dữ liệu tài chính ra tệp CSV');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importBackupJSON(String(reader.result || ''));
      if (result.ok) {
        onNotify('Đã khôi phục dữ liệu từ tệp sao lưu');
      } else {
        onNotify(result.error || 'Khôi phục thất bại');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClearData = () => {
    clearSeedAndReset();
    setConfirmClear(false);
    onNotify('Đã xóa dữ liệu mẫu, sẵn sàng bắt đầu mới');
  };

  const handleRestoreSeed = () => {
    loadSeedData();
    onNotify('Đã nạp lại dữ liệu mẫu đầy đủ');
  };

  const handleToggleNotifications = async () => {
    if (!settings.notificationsEnabled && typeof Notification !== 'undefined') {
      const perm = await Notification.requestPermission();
      updateSettings({ notificationsEnabled: perm === 'granted' });
      onNotify(
        perm === 'granted'
          ? 'Đã bật thông báo trình duyệt'
          : 'Trình duyệt chưa cấp quyền thông báo'
      );
      return;
    }
    updateSettings({ notificationsEnabled: !settings.notificationsEnabled });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Cài đặt cá nhân & Dữ liệu
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Tùy chỉnh giao diện, múi giờ Việt Nam, tiền tệ VND và sao lưu dữ liệu cục bộ.
        </p>
      </div>

      {/* Cá nhân & Giao diện */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Hiển thị & Cá nhân hóa
        </h3>

        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-username" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Tên hiển thị trên lời chào
              </label>
              <input
                id="set-username"
                type="text"
                value={settings.userName}
                onChange={(e) => updateSettings({ userName: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="set-theme" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Chủ đề giao diện
              </label>
              <select
                id="set-theme"
                value={settings.theme}
                onChange={(e) => setTheme(e.target.value as ThemeMode)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="light">Sáng (Light)</option>
                <option value="dark">Tối (Dark)</option>
                <option value="system">Theo hệ thống</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Ngôn ngữ
              </span>
              <div className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                Tiếng Việt (vi-VN)
              </div>
            </div>
            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Đơn vị tiền tệ
              </span>
              <div className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm tabular-nums text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                VND (1.500.000 ₫)
              </div>
            </div>
            <div>
              <label htmlFor="set-weekstart" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Ngày bắt đầu tuần
              </label>
              <select
                id="set-weekstart"
                value={settings.weekStartDay}
                onChange={(e) =>
                  updateSettings({ weekStartDay: Number(e.target.value) as WeekStartDay })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value={1}>Thứ Hai</option>
                <option value={0}>Chủ Nhật</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-slate-200 border-t border-slate-200 pt-2 dark:divide-slate-800 dark:border-slate-800">
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Trợ lý AI (Gemini)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cho phép phân tích ngữ cảnh và tách mục tiêu thành việc nhỏ ở giai đoạn AI.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.aiEnabled}
                onClick={() => updateSettings({ aiEnabled: !settings.aiEnabled })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  settings.aiEnabled ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                    settings.aiEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Thông báo trình duyệt
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Nhắc nhở hạn chót công việc và hoàn thành phiên tập trung.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.notificationsEnabled}
                onClick={handleToggleNotifications}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  settings.notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                    settings.notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Chạy lại hướng dẫn khởi động 3 bước</span>
            </button>
          </div>
        </div>
      </section>

      {/* Sao lưu & Dữ liệu mẫu */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Sao lưu & Dữ liệu mẫu
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Toàn bộ dữ liệu được lưu an toàn trên trình duyệt qua lớp repository cục bộ.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4" />
            <span>Xuất sao lưu JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-4 w-4" />
            <span>Nhập JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleExportFinanceCSV}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Xuất CSV tài chính</span>
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
                <span>Xóa dữ liệu mẫu</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-600 dark:text-rose-400">
                  Xác nhận xóa toàn bộ dữ liệu hiện tại?
                </span>
                <button
                  type="button"
                  onClick={handleClearData}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
                >
                  Xóa ngay
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Hủy
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleRestoreSeed}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Nạp lại dữ liệu mẫu</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

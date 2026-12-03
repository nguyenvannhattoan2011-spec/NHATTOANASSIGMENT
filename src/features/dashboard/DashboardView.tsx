import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Check,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { formatCompactVND, formatVND } from '@/src/lib/currency';
import {
  computeDashboardSummary,
  getMonthlyExpensesByCategory,
  getProductivity7Days,
} from '@/src/lib/dashboardLogic';
import {
  formatDeadlineVN,
  formatTodayHeaderVN,
  getGreetingVN,
  getTodayISO,
  isOverdueISO,
  isSameDayISO,
} from '@/src/lib/date';
import { calculatePriorityScore, sortTasks } from '@/src/lib/taskLogic';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';

interface DashboardViewProps {
  onOpenQuickAdd: (tab?: 'task' | 'expense' | 'note') => void;
  onOpenOnboarding: () => void;
}

const CHART_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#64748b'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenQuickAdd,
  onOpenOnboarding,
}) => {
  const tasks = useLifeOSStore((s) => s.tasks);
  const mitTaskIds = useLifeOSStore((s) => s.mitTaskIds);
  const mitDate = useLifeOSStore((s) => s.mitDate);
  const habits = useLifeOSStore((s) => s.habits);
  const transactions = useLifeOSStore((s) => s.transactions);
  const focusSessions = useLifeOSStore((s) => s.focusSessions);
  const objectives = useLifeOSStore((s) => s.objectives);
  const settings = useLifeOSStore((s) => s.settings);

  const toggleMIT = useLifeOSStore((s) => s.toggleMIT);
  const addQuickMIT = useLifeOSStore((s) => s.addQuickMIT);
  const toggleTaskDone = useLifeOSStore((s) => s.toggleTaskDone);
  const setActiveRoute = useLifeOSStore((s) => s.setActiveRoute);

  const [newMitText, setNewMitText] = useState('');
  const [showMitPicker, setShowMitPicker] = useState(false);

  const today = getTodayISO();
  const greeting = getGreetingVN(settings.userName);
  const todayLabel = formatTodayHeaderVN();

  const summary = useMemo(
    () =>
      computeDashboardSummary(
        tasks,
        habits,
        transactions,
        focusSessions,
        objectives,
        today
      ),
    [tasks, habits, transactions, focusSessions, objectives, today]
  );

  const productivityData = useMemo(
    () => getProductivity7Days(tasks, focusSessions, today),
    [tasks, focusSessions, today]
  );

  const expenseCategoriesData = useMemo(
    () => getMonthlyExpensesByCategory(transactions, today),
    [transactions, today]
  );

  const activeMitIds = mitDate === today ? mitTaskIds : [];
  const mitTasks = activeMitIds
    .map((id) => tasks.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const candidateTasksForMit = useMemo(
    () =>
      sortTasks(
        tasks.filter((t) => t.status !== 'done' && !activeMitIds.includes(t.id)),
        'priority'
      ).slice(0, 8),
    [tasks, activeMitIds]
  );

  const urgentAndTodayTasks = useMemo(
    () =>
      sortTasks(
        tasks.filter(
          (t) =>
            t.status !== 'done' &&
            (isSameDayISO(t.dueDate, today) || isOverdueISO(t.dueDate, today))
        ),
        'priority'
      ).slice(0, 6),
    [tasks, today]
  );

  const handleAddMitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMitText.trim() || mitTasks.length >= 3) return;
    addQuickMIT(newMitText);
    setNewMitText('');
  };

  return (
    <div className="space-y-8">
      {/* Greeting & Quick Actions */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {todayLabel}
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            {greeting}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!settings.onboardingCompleted && (
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Thiết lập nhanh 3 bước
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenQuickAdd('expense')}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            + Ghi chi tiêu
          </button>
          <button
            type="button"
            onClick={() => onOpenQuickAdd('note')}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            + Ghi chú
          </button>
        </div>
      </section>

      {/* Dominant Focal Anchor: MIT (Most Important Tasks, max 3) */}
      <section
        aria-labelledby="mit-heading"
        className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3
              id="mit-heading"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Hôm nay quan trọng nhất là gì?
            </h3>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Chọn tối đa 3 việc MIT (Most Important Tasks) tạo tác động lớn nhất hôm nay.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
              {mitTasks.length} / 3 việc MIT
            </span>
            {mitTasks.length < 3 && (
              <button
                type="button"
                onClick={() => setShowMitPicker((prev) => !prev)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {showMitPicker ? 'Đóng danh sách' : 'Chọn từ việc có sẵn'}
              </button>
            )}
          </div>
        </div>

        {/* MIT List */}
        <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
          {mitTasks.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Chưa có việc trọng tâm nào cho hôm nay. Hãy thêm mới hoặc chọn từ danh sách công việc.
              </p>
            </div>
          ) : (
            mitTasks.map((task, idx) => {
              const isDone = task.status === 'done';
              return (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      aria-label={
                        isDone
                          ? `Đánh dấu chưa xong: ${task.title}`
                          : `Hoàn thành: ${task.title}`
                      }
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isDone
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 bg-white hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-800'
                      }`}
                    >
                      {isDone && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          isDone
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        <span className="mr-2 tabular-nums text-xs text-indigo-600 dark:text-indigo-400">
                          0{idx + 1}.
                        </span>
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{task.project}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{task.estimatedMinutes} phút</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Điểm ưu tiên {calculatePriorityScore(task)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleMIT(task.id)}
                    aria-label={`Bỏ khỏi MIT: ${task.title}`}
                    title="Bỏ khỏi MIT hôm nay"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Inline add new MIT or pick from existing */}
        {mitTasks.length < 3 && (
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <form onSubmit={handleAddMitSubmit} className="flex gap-2">
              <input
                type="text"
                value={newMitText}
                onChange={(e) => setNewMitText(e.target.value)}
                placeholder="Nhập nhanh 1 việc quan trọng nhất hôm nay..."
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:focus:bg-slate-800"
              />
              <button
                type="submit"
                disabled={!newMitText.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Đặt làm MIT</span>
              </button>
            </form>

            {showMitPicker && (
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
                <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  Gợi ý theo điểm ưu tiên cao nhất:
                </p>
                {candidateTasksForMit.length === 0 ? (
                  <p className="text-xs text-slate-500">Không còn công việc nào chưa hoàn thành.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {candidateTasksForMit.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleMIT(t.id)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs transition-colors hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500"
                      >
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                          {t.title}
                        </span>
                        <span className="tabular-nums text-[11px] text-indigo-600 shrink-0 dark:text-indigo-400">
                          + Chọn
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5 Overview Metric Cards */}
      <section
        aria-label="Chỉ số tổng quan"
        className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Việc hôm nay
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.tasksTodayDone}/{summary.tasksTodayTotal}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {summary.overdueCount > 0 ? (
              <span className="text-rose-600 dark:text-rose-400">
                {summary.overdueCount} việc quá hạn
              </span>
            ) : (
              'Đúng tiến độ'
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Thói quen hôm nay
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.habitsPercent}%
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {summary.habitsTodayDone}/{summary.habitsTodayTotal} thói quen
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Chi tiêu tháng này
          </p>
          <p
            title={formatVND(summary.monthlyExpenseVND)}
            className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100"
          >
            {formatCompactVND(summary.monthlyExpenseVND)}
          </p>
          <p className="mt-1 truncate text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Thu: {formatCompactVND(summary.monthlyIncomeVND)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Tập trung hôm nay
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.focusHoursToday.toFixed(1).replace('.', ',')} giờ
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {summary.focusMinutesToday} phút Pomodoro
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 md:col-span-1 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Tiến độ mục tiêu
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.goalsProgressPercent}%
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {summary.activeObjectivesCount} mục tiêu OKR
          </p>
        </div>
      </section>

      {/* Quick Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 7-day productivity chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Năng suất 7 ngày qua
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Số công việc hoàn thành và phút tập trung theo ngày
              </p>
            </div>
          </div>

          <div className="mt-5 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivityData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(99, 102, 241, 0.08)' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => {
                    if (name === 'completedTasks') return [`${value} việc`, 'Hoàn thành'];
                    return [`${value} phút`, 'Tập trung'];
                  }}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.fullDate
                      ? `Ngày ${payload[0].payload.fullDate}`
                      : ''
                  }
                />
                <Bar
                  dataKey="completedTasks"
                  name="completedTasks"
                  fill="#4f46e5"
                  radius={[4, 4, 0, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Expenses by Category */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Chi tiêu tháng theo danh mục
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Tổng hợp chi tiêu VND trong tháng hiện tại
              </p>
            </div>
            <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {formatVND(summary.monthlyExpenseVND)}
            </span>
          </div>

          {expenseCategoriesData.length === 0 ? (
            <div className="flex h-60 flex-col items-center justify-center text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Chưa có giao dịch chi tiêu nào trong tháng này.
              </p>
              <button
                type="button"
                onClick={() => onOpenQuickAdd('expense')}
                className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Ghi khoản chi đầu tiên
              </button>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
              <div className="h-52 sm:col-span-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={expenseCategoriesData}
                    layout="vertical"
                    margin={{ top: 4, right: 12, left: 0, bottom: 4 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="categoryName"
                      width={96}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) => [formatVND(Number(val)), 'Đã chi']}
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={16}>
                      {expenseCategoriesData.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5 sm:col-span-6">
                {expenseCategoriesData.map((item, idx) => (
                  <div
                    key={item.categoryName}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-xs"
                        style={{
                          backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                        }}
                      />
                      <span className="truncate text-slate-700 dark:text-slate-300">
                        {item.categoryName}
                      </span>
                    </div>
                    <div className="ml-2 flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {formatCompactVND(item.amount)}
                      </span>
                      <span className="w-8 text-right text-slate-500 dark:text-slate-400">
                        {item.percent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Today & Overdue Action List */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Việc cần xử lý hôm nay & quá hạn
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Sắp xếp tự động theo điểm ưu tiên = Quan trọng × Khẩn cấp / Thời gian
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveRoute('tasks')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0 dark:text-indigo-400"
          >
            <span>Mở bảng công việc</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {urgentAndTodayTasks.length === 0 ? (
          <div className="mt-4 rounded-lg bg-slate-50 px-4 py-6 text-center dark:bg-slate-800/50">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Tuyệt vời! Bạn không còn việc quá hạn hay đến hạn chưa xong hôm nay.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {urgentAndTodayTasks.map((task) => {
              const overdue = isOverdueISO(task.dueDate, today);
              const isMit = activeMitIds.includes(task.id);
              return (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      aria-label={`Đánh dấu hoàn thành: ${task.title}`}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white transition-colors hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-800"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {task.title}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{task.project}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            overdue
                              ? 'font-medium text-rose-600 dark:text-rose-400'
                              : undefined
                          }
                        >
                          {formatDeadlineVN(task.dueDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{task.estimatedMinutes} phút</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleMIT(task.id)}
                      aria-label={isMit ? 'Bỏ chọn MIT' : 'Đưa vào MIT hôm nay'}
                      title={isMit ? 'Đang là MIT' : 'Đưa vào MIT hôm nay'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                        isMit
                          ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isMit ? 'fill-current' : ''}`} />
                    </button>
                    <span className="w-12 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {calculatePriorityScore(task)}đ
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

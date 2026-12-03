import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Columns3,
  Grid2x2,
  Inbox,
  List,
  Plus,
  Search,
  Star,
} from 'lucide-react';
import { formatDeadlineVN, getTodayISO, isOverdueISO } from '@/src/lib/date';
import {
  calculatePriorityScore,
  filterTasks,
  getUniqueProjects,
  QUADRANT_META,
  sortTasks,
  TASK_STATUS_META,
  TaskFilterOptions,
  TaskSortBy,
} from '@/src/lib/taskLogic';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';
import { EisenhowerQuadrant, Task, TaskStatus } from '@/src/types';
import { TaskCalendarView } from './TaskCalendarView';
import { TaskDetailDrawer } from './TaskDetailDrawer';
import { TaskEisenhowerView } from './TaskEisenhowerView';
import { TaskKanbanView } from './TaskKanbanView';

type TaskViewMode = 'list' | 'kanban' | 'eisenhower' | 'calendar';

interface TasksViewProps {
  onOpenQuickAdd: () => void;
  onNotify: (msg: string) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  onOpenQuickAdd,
  onNotify,
}) => {
  const tasks = useLifeOSStore((s) => s.tasks);
  const mitTaskIds = useLifeOSStore((s) => s.mitTaskIds);
  const mitDate = useLifeOSStore((s) => s.mitDate);
  const addTask = useLifeOSStore((s) => s.addTask);
  const toggleTaskDone = useLifeOSStore((s) => s.toggleTaskDone);
  const setTaskStatus = useLifeOSStore((s) => s.setTaskStatus);
  const toggleMIT = useLifeOSStore((s) => s.toggleMIT);

  const [viewMode, setViewMode] = useState<TaskViewMode>('list');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [inboxCapture, setInboxCapture] = useState('');

  const [filters, setFilters] = useState<TaskFilterOptions>({
    search: '',
    status: 'all',
    project: 'all',
    quadrant: 'all',
    timeframe: 'all',
  });
  const [sortBy, setSortBy] = useState<TaskSortBy>('priority');

  const today = getTodayISO();
  const projects = useMemo(() => getUniqueProjects(tasks), [tasks]);
  const inboxCount = useMemo(
    () => tasks.filter((t) => t.status === 'inbox').length,
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    const f = filterTasks(tasks, filters, today);
    return sortTasks(f, sortBy);
  }, [tasks, filters, sortBy, today]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  const handleInboxCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inboxCapture.trim()) return;
    addTask({
      title: inboxCapture.trim(),
      status: 'inbox',
      dueDate: null,
      importance: 3,
      urgency: 3,
      estimatedMinutes: 30,
    });
    setInboxCapture('');
    onNotify('Đã lưu vào Inbox chờ phân loại');
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      status: 'all',
      project: 'all',
      quadrant: 'all',
      timeframe: 'all',
    });
  };

  const hasActiveFilter =
    filters.search !== '' ||
    filters.status !== 'all' ||
    filters.project !== 'all' ||
    filters.quadrant !== 'all' ||
    filters.timeframe !== 'all';

  return (
    <div className="space-y-6">
      {/* Header + View Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Công việc (GTD & Eisenhower)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Ghi nhanh vào Inbox, phân loại theo ma trận ưu tiên và theo dõi tiến độ.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ xem công việc"
          className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
        >
          {(
            [
              { id: 'list', label: 'Danh sách', icon: List },
              { id: 'kanban', label: 'Kanban', icon: Columns3 },
              { id: 'eisenhower', label: 'Eisenhower', icon: Grid2x2 },
              { id: 'calendar', label: 'Lịch', icon: Calendar },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setViewMode(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Inbox Capture + Inbox Triage Toggle */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <form onSubmit={handleInboxCapture} className="flex flex-1 gap-2">
          <input
            type="text"
            value={inboxCapture}
            onChange={(e) => setInboxCapture(e.target.value)}
            placeholder="Ghi nhanh ý tưởng hoặc việc cần làm vào Inbox..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:focus:bg-slate-800"
          />
          <button
            type="submit"
            disabled={!inboxCapture.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Lưu Inbox</span>
          </button>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                status: prev.status === 'inbox' ? 'all' : 'inbox',
              }))
            }
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              filters.status === 'inbox'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            <span>Inbox</span>
            <span className="tabular-nums font-semibold">{inboxCount}</span>
          </button>

          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            + Tạo đầy đủ
          </button>
        </div>
      </div>

      {/* Filter, Search, Sort Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            placeholder="Tìm theo tên việc, dự án, nhãn..."
            aria-label="Tìm kiếm công việc"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <select
          aria-label="Lọc theo thời hạn"
          value={filters.timeframe}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              timeframe: e.target.value as TaskFilterOptions['timeframe'],
            }))
          }
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">Mọi thời hạn</option>
          <option value="today">Hôm nay</option>
          <option value="overdue">Quá hạn</option>
          <option value="upcoming">Sắp tới</option>
        </select>

        <select
          aria-label="Lọc theo trạng thái"
          value={filters.status}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              status: e.target.value as TaskStatus | 'all',
            }))
          }
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">Mọi trạng thái</option>
          {(Object.keys(TASK_STATUS_META) as TaskStatus[]).map((st) => (
            <option key={st} value={st}>
              {TASK_STATUS_META[st].label}
            </option>
          ))}
        </select>

        <select
          aria-label="Lọc theo dự án"
          value={filters.project}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, project: e.target.value }))
          }
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">Mọi dự án</option>
          {projects.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          aria-label="Lọc theo Eisenhower"
          value={filters.quadrant}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              quadrant: e.target.value as EisenhowerQuadrant | 'all',
            }))
          }
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">Mọi nhóm Eisenhower</option>
          {(Object.keys(QUADRANT_META) as EisenhowerQuadrant[]).map((q) => (
            <option key={q} value={q}>
              {QUADRANT_META[q].title}
            </option>
          ))}
        </select>

        <select
          aria-label="Sắp xếp công việc"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as TaskSortBy)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="priority">Sắp xếp: Điểm ưu tiên</option>
          <option value="dueDate">Sắp xếp: Hạn chót</option>
          <option value="estimatedMinutes">Sắp xếp: Nhanh làm nhất</option>
          <option value="createdAt">Sắp xếp: Mới nhất</option>
        </select>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-indigo-600 hover:underline whitespace-nowrap shrink-0 dark:text-indigo-400"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* View Rendering */}
      {viewMode === 'list' && (
        <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {tasks.length === 0
                  ? 'Chưa có công việc nào trong LifeOS'
                  : 'Không tìm thấy công việc phù hợp với bộ lọc'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {tasks.length === 0
                  ? 'Hãy thêm công việc đầu tiên hoặc ghi nhanh vào Inbox ở phía trên.'
                  : 'Thử bỏ bớt điều kiện lọc hoặc tìm kiếm từ khóa khác.'}
              </p>
              <button
                type="button"
                onClick={hasActiveFilter ? resetFilters : onOpenQuickAdd}
                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                {hasActiveFilter ? 'Đặt lại bộ lọc' : 'Tạo công việc đầu tiên'}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTasks.map((task: Task) => {
                const isDone = task.status === 'done';
                const overdue = !isDone && isOverdueISO(task.dueDate, today);
                const isMit = mitDate === today && mitTaskIds.includes(task.id);
                const doneSub = task.subtasks.filter((s) => s.completed).length;

                return (
                  <div
                    key={task.id}
                    className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center sm:px-5 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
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

                      <button
                        type="button"
                        onClick={() => setSelectedTaskId(task.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p
                          className={`text-sm font-medium ${
                            isDone
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{task.project}</span>
                          <span aria-hidden="true">·</span>
                          <span className={QUADRANT_META[task.quadrant].accentText}>
                            {QUADRANT_META[task.quadrant].title}
                          </span>
                          {task.dueDate && (
                            <>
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
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{task.estimatedMinutes} phút</span>
                          {task.subtasks.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                Việc con {doneSub}/{task.subtasks.length}
                              </span>
                            </>
                          )}
                          {task.tags.slice(0, 2).map((tag) => (
                            <React.Fragment key={tag}>
                              <span aria-hidden="true">·</span>
                              <span>#{tag}</span>
                            </React.Fragment>
                          ))}
                        </div>
                      </button>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pl-8 sm:pl-0 shrink-0">
                      <select
                        aria-label={`Trạng thái của ${task.title}`}
                        value={task.status}
                        onChange={(e) =>
                          setTaskStatus(task.id, e.target.value as TaskStatus)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {(Object.keys(TASK_STATUS_META) as TaskStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {TASK_STATUS_META[st].shortLabel}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => toggleMIT(task.id)}
                        aria-label={isMit ? 'Bỏ khỏi MIT hôm nay' : 'Chọn làm MIT hôm nay'}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                          isMit
                            ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${isMit ? 'fill-current' : ''}`} />
                      </button>

                      <span
                        title="Điểm ưu tiên = (Quan trọng × Khẩn cấp) / Thời gian"
                        className="w-12 text-right font-mono text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300"
                      >
                        {calculatePriorityScore(task)}đ
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {viewMode === 'kanban' && (
        <TaskKanbanView
          tasks={filteredTasks}
          onSelectTask={(t) => setSelectedTaskId(t.id)}
        />
      )}

      {viewMode === 'eisenhower' && (
        <TaskEisenhowerView
          tasks={filteredTasks}
          onSelectTask={(t) => setSelectedTaskId(t.id)}
        />
      )}

      {viewMode === 'calendar' && (
        <TaskCalendarView
          tasks={filteredTasks}
          onSelectTask={(t) => setSelectedTaskId(t.id)}
        />
      )}

      <TaskDetailDrawer
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
        onNotify={onNotify}
      />
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { vi } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { extractDateOnly, getTodayISO } from '@/src/lib/date';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';
import { Task } from '@/src/types';

interface TaskCalendarViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

export const TaskCalendarView: React.FC<TaskCalendarViewProps> = ({
  tasks,
  onSelectTask,
}) => {
  const weekStartDay = useLifeOSStore((s) => s.settings.weekStartDay);
  const addTask = useLifeOSStore((s) => s.addTask);

  const today = getTodayISO();
  const [cursorDate, setCursorDate] = useState(() => parseISO(today));
  const [selectedDayISO, setSelectedDayISO] = useState(today);
  const [quickTitle, setQuickTitle] = useState('');

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursorDate), {
      weekStartsOn: weekStartDay,
    });
    const end = endOfWeek(endOfMonth(cursorDate), {
      weekStartsOn: weekStartDay,
    });
    return eachDayOfInterval({ start, end });
  }, [cursorDate, weekStartDay]);

  const weekdayLabels =
    weekStartDay === 1
      ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
      : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach((t) => {
      const d = extractDateOnly(t.dueDate);
      if (!d) return;
      const list = map.get(d) ?? [];
      list.push(t);
      map.set(d, list);
    });
    return map;
  }, [tasks]);

  const selectedDayTasks = tasksByDate.get(selectedDayISO) ?? [];

  const handleQuickCreateOnDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask({
      title: quickTitle.trim(),
      dueDate: selectedDayISO,
      status: 'todo',
    });
    setQuickTitle('');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Month Grid */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold capitalize text-slate-900 dark:text-slate-100">
            {format(cursorDate, 'MMMM yyyy', { locale: vi })}
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCursorDate((d) => subMonths(d, 1))}
              aria-label="Tháng trước"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCursorDate(parseISO(today));
                setSelectedDayISO(today);
              }}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Hôm nay
            </button>
            <button
              type="button"
              onClick={() => setCursorDate((d) => addMonths(d, 1))}
              aria-label="Tháng sau"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          {weekdayLabels.map((lbl) => (
            <div key={lbl} className="py-1.5">
              {lbl}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {days.map((day) => {
            const iso = format(day, 'yyyy-MM-dd');
            const inMonth = isSameMonth(day, cursorDate);
            const isToday = iso === today;
            const isSelected = iso === selectedDayISO;
            const dayTasks = tasksByDate.get(iso) ?? [];

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedDayISO(iso)}
                className={`flex min-h-[72px] flex-col items-start rounded-lg border p-1.5 text-left transition-colors sm:min-h-[88px] sm:p-2 ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-500/10'
                    : 'border-slate-100 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                } ${!inMonth ? 'opacity-45' : ''}`}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium tabular-nums ${
                    isToday
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {format(day, 'd')}
                </span>

                <div className="mt-1 w-full space-y-1">
                  {dayTasks.slice(0, 2).map((t) => (
                    <div
                      key={t.id}
                      className={`truncate rounded px-1 py-0.5 text-[10px] font-medium ${
                        t.status === 'done'
                          ? 'bg-slate-100 text-slate-400 line-through dark:bg-slate-800 dark:text-slate-500'
                          : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                      }`}
                    >
                      {t.title}
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <div className="px-1 text-[10px] tabular-nums text-slate-500">
                      +{dayTasks.length - 2} việc
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Ngày {format(parseISO(selectedDayISO), 'dd/MM/yyyy')}
        </h3>
        <p className="mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {selectedDayTasks.length} công việc có hạn trong ngày này
        </p>

        <form onSubmit={handleQuickCreateOnDay} className="mt-4 flex gap-2">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Thêm việc cho ngày này..."
            className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={!quickTitle.trim()}
            aria-label="Thêm việc vào ngày đã chọn"
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {selectedDayTasks.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Không có công việc nào đến hạn ngày này.
            </p>
          ) : (
            selectedDayTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => onSelectTask(task)}
                className="flex w-full items-center justify-between gap-2 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-medium ${
                      task.status === 'done'
                        ? 'text-slate-400 line-through'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {task.project} · {task.estimatedMinutes} phút
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

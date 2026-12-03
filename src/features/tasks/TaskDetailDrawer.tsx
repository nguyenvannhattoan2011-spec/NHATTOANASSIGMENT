import React, { useEffect, useState } from 'react';
import { Check, Plus, Star, Trash2, X } from 'lucide-react';
import { getTodayISO } from '@/src/lib/date';
import {
  calculatePriorityScore,
  QUADRANT_META,
  suggestQuadrant,
  TASK_STATUS_META,
} from '@/src/lib/taskLogic';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';
import { EisenhowerQuadrant, RecurrenceRule, Task, TaskStatus } from '@/src/types';

interface TaskDetailDrawerProps {
  task: Task | null;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const TaskDetailDrawer: React.FC<TaskDetailDrawerProps> = ({
  task,
  onClose,
  onNotify,
}) => {
  const updateTask = useLifeOSStore((s) => s.updateTask);
  const setTaskStatus = useLifeOSStore((s) => s.setTaskStatus);
  const deleteTask = useLifeOSStore((s) => s.deleteTask);
  const addSubtask = useLifeOSStore((s) => s.addSubtask);
  const toggleSubtask = useLifeOSStore((s) => s.toggleSubtask);
  const deleteSubtask = useLifeOSStore((s) => s.deleteSubtask);
  const mitTaskIds = useLifeOSStore((s) => s.mitTaskIds);
  const mitDate = useLifeOSStore((s) => s.mitDate);
  const toggleMIT = useLifeOSStore((s) => s.toggleMIT);

  const [newSubtask, setNewSubtask] = useState('');
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (!task) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [task, onClose]);

  if (!task) return null;

  const today = getTodayISO();
  const isMit = mitDate === today && mitTaskIds.includes(task.id);
  const suggestion = suggestQuadrant({
    dueDate: task.dueDate,
    importance: task.importance,
    urgency: task.urgency,
  });
  const score = calculatePriorityScore(task);

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    addSubtask(task.id, newSubtask);
    setNewSubtask('');
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tagInput.trim().replace(/^#/, '');
    if (!cleaned) return;
    if (!task.tags.includes(cleaned)) {
      updateTask(task.id, { tags: [...task.tags, cleaned] });
    }
    setTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    updateTask(task.id, { tags: task.tags.filter((t) => t !== tag) });
  };

  const handleDelete = () => {
    deleteTask(task.id);
    onNotify('Đã xóa công việc');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chi tiết công việc"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => toggleMIT(task.id)}
              aria-label={isMit ? 'Bỏ khỏi MIT hôm nay' : 'Đưa vào MIT hôm nay'}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isMit
                  ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700/60 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${isMit ? 'fill-current' : ''}`} />
              <span>{isMit ? 'MIT hôm nay' : 'Chọn làm MIT'}</span>
            </button>

            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              Điểm ưu tiên: {score}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleDelete}
              aria-label="Xóa công việc"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng chi tiết"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div>
            <label htmlFor="td-title" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Tiêu đề
            </label>
            <input
              id="td-title"
              type="text"
              value={task.title}
              onChange={(e) => updateTask(task.id, { title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-base font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="td-desc" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Mô tả chi tiết
            </label>
            <textarea
              id="td-desc"
              rows={3}
              value={task.description}
              onChange={(e) => updateTask(task.id, { description: e.target.value })}
              placeholder="Ghi chú bối cảnh, tài liệu liên quan..."
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="td-status" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                Trạng thái (GTD)
              </label>
              <select
                id="td-status"
                value={task.status}
                onChange={(e) => setTaskStatus(task.id, e.target.value as TaskStatus)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {(Object.keys(TASK_STATUS_META) as TaskStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {TASK_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="td-due" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                Hạn chót
              </label>
              <input
                id="td-due"
                type="date"
                value={task.dueDate ? task.dueDate.slice(0, 10) : ''}
                onChange={(e) =>
                  updateTask(task.id, { dueDate: e.target.value || null })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="td-imp" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                Quan trọng
              </label>
              <select
                id="td-imp"
                value={task.importance}
                onChange={(e) =>
                  updateTask(task.id, {
                    importance: Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {[5, 4, 3, 2, 1].map((v) => (
                  <option key={v} value={v}>
                    {v} / 5
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="td-urg" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                Khẩn cấp
              </label>
              <select
                id="td-urg"
                value={task.urgency}
                onChange={(e) =>
                  updateTask(task.id, {
                    urgency: Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {[5, 4, 3, 2, 1].map((v) => (
                  <option key={v} value={v}>
                    {v} / 5
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="td-min" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                Thời gian (phút)
              </label>
              <input
                id="td-min"
                type="number"
                min={5}
                max={480}
                step={5}
                value={task.estimatedMinutes}
                onChange={(e) =>
                  updateTask(task.id, {
                    estimatedMinutes: Math.max(5, Number(e.target.value) || 30),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Eisenhower Quadrant + Suggestion */}
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="td-quad" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Ma trận Eisenhower
              </label>
              {suggestion.quadrant !== task.quadrant && (
                <button
                  type="button"
                  onClick={() => updateTask(task.id, { quadrant: suggestion.quadrant })}
                  className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Áp dụng gợi ý: {QUADRANT_META[suggestion.quadrant].title}
                </button>
              )}
            </div>
            <select
              id="td-quad"
              value={task.quadrant}
              onChange={(e) =>
                updateTask(task.id, { quadrant: e.target.value as EisenhowerQuadrant })
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {(Object.keys(QUADRANT_META) as EisenhowerQuadrant[]).map((q) => (
                <option key={q} value={q}>
                  {QUADRANT_META[q].title} — {QUADRANT_META[q].subtitle}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Phân tích tự động: {suggestion.reason}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="td-project" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                Dự án
              </label>
              <input
                id="td-project"
                type="text"
                value={task.project}
                onChange={(e) => updateTask(task.id, { project: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="td-rec" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                Lặp lại
              </label>
              <select
                id="td-rec"
                value={task.recurrence}
                onChange={(e) =>
                  updateTask(task.id, { recurrence: e.target.value as RecurrenceRule })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="none">Không lặp</option>
                <option value="daily">Hằng ngày</option>
                <option value="weekly">Hằng tuần</option>
                <option value="monthly">Hằng tháng</option>
              </select>
            </div>
          </div>

          {/* Tags */}
          <div>
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Nhãn
            </span>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              {task.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300"
                >
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    aria-label={`Xóa nhãn ${tag}`}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <form onSubmit={handleAddTag} className="mt-2 flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Thêm nhãn mới..."
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Thêm nhãn
              </button>
            </form>
          </div>

          {/* Subtasks */}
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Việc con (Subtasks)
              </span>
              <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length}
              </span>
            </div>

            <div className="mt-2.5 space-y-2">
              {task.subtasks.map((st) => (
                <div key={st.id} className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSubtask(task.id, st.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        st.completed
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {st.completed && <Check className="h-3 w-3" />}
                    </span>
                    <span
                      className={`truncate text-sm ${
                        st.completed
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {st.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSubtask(task.id, st.id)}
                    aria-label={`Xóa việc con ${st.title}`}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSubtask} className="mt-3 flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Thêm bước thực hiện nhỏ..."
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

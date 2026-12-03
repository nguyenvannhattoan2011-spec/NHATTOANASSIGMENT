import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { formatDeadlineVN, getTodayISO, isOverdueISO } from '@/src/lib/date';
import { calculatePriorityScore, TASK_STATUS_META } from '@/src/lib/taskLogic';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';
import { Task, TaskStatus } from '@/src/types';

interface TaskKanbanViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

const COLUMNS: TaskStatus[] = ['inbox', 'todo', 'in_progress', 'waiting', 'done'];

export const TaskKanbanView: React.FC<TaskKanbanViewProps> = ({
  tasks,
  onSelectTask,
}) => {
  const setTaskStatus = useLifeOSStore((s) => s.setTaskStatus);
  const toggleTaskDone = useLifeOSStore((s) => s.toggleTaskDone);
  const addTask = useLifeOSStore((s) => s.addTask);

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
  const [addingInCol, setAddingInCol] = useState<TaskStatus | null>(null);
  const [quickTitle, setQuickTitle] = useState('');

  const today = getTodayISO();

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, col: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== col) setDragOverColumn(col);
  };

  const handleDrop = (e: React.DragEvent, col: TaskStatus) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (id) {
      setTaskStatus(id, col);
    }
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  const handleQuickAdd = (e: React.FormEvent, col: TaskStatus) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask({
      title: quickTitle.trim(),
      status: col,
      dueDate: col === 'inbox' ? null : today,
    });
    setQuickTitle('');
    setAddingInCol(null);
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col);
        const meta = TASK_STATUS_META[col];
        const isOver = dragOverColumn === col;

        return (
          <div
            key={col}
            onDragOver={(e) => handleDragOver(e, col)}
            onDragLeave={() => setDragOverColumn(null)}
            onDrop={(e) => handleDrop(e, col)}
            className={`flex min-h-[340px] flex-col rounded-xl border p-3 transition-colors ${
              isOver
                ? 'border-indigo-500 bg-indigo-50/40 dark:border-indigo-400 dark:bg-indigo-950/20'
                : 'border-slate-200 bg-slate-100/60 dark:border-slate-800 dark:bg-slate-900/60'
            }`}
          >
            {/* Column Header */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {meta.shortLabel}
                </h3>
                <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  {colTasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAddingInCol(addingInCol === col ? null : col);
                  setQuickTitle('');
                }}
                aria-label={`Thêm nhanh vào cột ${meta.label}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Inline Quick Add */}
            {addingInCol === col && (
              <form onSubmit={(e) => handleQuickAdd(e, col)} className="mb-2.5 space-y-2">
                <input
                  type="text"
                  autoFocus
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="Tên công việc..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAddingInCol(null)}
                    className="rounded-md px-2.5 py-1 text-xs text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    Thêm
                  </button>
                </div>
              </form>
            )}

            {/* Cards */}
            <div className="flex-1 space-y-2.5">
              {colTasks.length === 0 ? (
                <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-200 px-3 text-center text-xs text-slate-400 dark:border-slate-800">
                  Kéo việc vào đây
                </div>
              ) : (
                colTasks.map((task) => {
                  const overdue =
                    task.status !== 'done' && isOverdueISO(task.dueDate, today);
                  const doneCount = task.subtasks.filter((s) => s.completed).length;

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      onDragEnd={() => {
                        setDraggedTaskId(null);
                        setDragOverColumn(null);
                      }}
                      onClick={() => onSelectTask(task)}
                      className={`cursor-pointer rounded-lg border border-slate-200 bg-white p-3 transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600 ${
                        draggedTaskId === task.id ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTaskDone(task.id);
                          }}
                          aria-label={
                            task.status === 'done'
                              ? `Bỏ hoàn thành ${task.title}`
                              : `Hoàn thành ${task.title}`
                          }
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            task.status === 'done'
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-300 hover:border-indigo-500 dark:border-slate-600'
                          }`}
                        >
                          {task.status === 'done' && <Check className="h-3 w-3" />}
                        </button>
                        <p
                          className={`text-sm font-medium leading-snug ${
                            task.status === 'done'
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="truncate">{task.project}</span>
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
                        </div>
                        <span className="font-mono tabular-nums">
                          {doneCount > 0 && `${doneCount}/${task.subtasks.length} · `}
                          {calculatePriorityScore(task)}đ
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

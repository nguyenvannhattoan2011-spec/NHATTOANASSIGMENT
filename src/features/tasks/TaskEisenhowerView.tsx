import React, { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { formatDeadlineVN, getTodayISO, isOverdueISO } from '@/src/lib/date';
import {
  calculatePriorityScore,
  QUADRANT_META,
  suggestQuadrant,
} from '@/src/lib/taskLogic';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';
import { EisenhowerQuadrant, Task } from '@/src/types';

interface TaskEisenhowerViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

const QUADRANTS: EisenhowerQuadrant[] = [
  'q1_do',
  'q2_schedule',
  'q3_delegate',
  'q4_eliminate',
];

export const TaskEisenhowerView: React.FC<TaskEisenhowerViewProps> = ({
  tasks,
  onSelectTask,
}) => {
  const setTaskQuadrant = useLifeOSStore((s) => s.setTaskQuadrant);
  const toggleTaskDone = useLifeOSStore((s) => s.toggleTaskDone);

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overQuadrant, setOverQuadrant] = useState<EisenhowerQuadrant | null>(null);

  const today = getTodayISO();
  const activeTasks = tasks.filter((t) => t.status !== 'done');

  const handleDrop = (e: React.DragEvent, q: EisenhowerQuadrant) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedId;
    if (id) {
      setTaskQuadrant(id, q);
    }
    setDraggedId(null);
    setOverQuadrant(null);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {QUADRANTS.map((quad) => {
        const meta = QUADRANT_META[quad];
        const quadTasks = activeTasks.filter((t) => t.quadrant === quad);
        const isOver = overQuadrant === quad;

        return (
          <section
            key={quad}
            onDragOver={(e) => {
              e.preventDefault();
              if (overQuadrant !== quad) setOverQuadrant(quad);
            }}
            onDragLeave={() => setOverQuadrant(null)}
            onDrop={(e) => handleDrop(e, quad)}
            className={`flex min-h-[280px] flex-col rounded-xl border bg-white p-5 transition-colors dark:bg-slate-900 ${
              isOver
                ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                : meta.borderAccent
            }`}
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className={`text-sm font-semibold ${meta.accentText}`}>
                  {meta.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {meta.subtitle} · {meta.actionHint}
                </p>
              </div>
              <span className="font-mono text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                {quadTasks.length}
              </span>
            </div>

            <div className="mt-3 flex-1 space-y-2">
              {quadTasks.length === 0 ? (
                <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-400 dark:border-slate-800">
                  Kéo công việc vào ô này
                </div>
              ) : (
                quadTasks.map((task) => {
                  const overdue = isOverdueISO(task.dueDate, today);
                  const suggestion = suggestQuadrant(task, today);
                  const hasBetterSuggestion = suggestion.quadrant !== task.quadrant;

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedId(task.id);
                        e.dataTransfer.setData('text/plain', task.id);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setOverQuadrant(null);
                      }}
                      onClick={() => onSelectTask(task)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 p-3 transition-colors hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-indigo-600 dark:hover:bg-slate-800"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTaskDone(task.id);
                            }}
                            aria-label={`Hoàn thành ${task.title}`}
                            className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-300 bg-white hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-900"
                          >
                            {task.status === 'done' && <Check className="h-3 w-3" />}
                          </button>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {task.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>{task.project}</span>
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
                              <span className="tabular-nums">{task.estimatedMinutes}p</span>
                            </div>
                          </div>
                        </div>

                        <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0 dark:text-slate-400">
                          {calculatePriorityScore(task)}đ
                        </span>
                      </div>

                      {hasBetterSuggestion && (
                        <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] dark:border-slate-700/70">
                          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <Sparkles className="h-3 w-3 text-indigo-500" />
                            Gợi ý chuyển sang {QUADRANT_META[suggestion.quadrant].title}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setTaskQuadrant(task.id, suggestion.quadrant);
                            }}
                            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            Chuyển ngay
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
};

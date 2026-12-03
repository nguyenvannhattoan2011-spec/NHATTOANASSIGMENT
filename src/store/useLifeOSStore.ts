import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createEmptyState, createSeedData } from '@/src/data/seed';
import { getNextRecurrenceDate, getNowISO, getTodayISO } from '@/src/lib/date';
import { createRepositoryStateStorage } from '@/src/lib/storage';
import { suggestQuadrant } from '@/src/lib/taskLogic';
import { generateId } from '@/src/lib/uuid';
import {
  ActiveRoute,
  AppSettings,
  EisenhowerQuadrant,
  LifeOSStateData,
  Note,
  ParaCategory,
  Subtask,
  Task,
  TaskStatus,
  ThemeMode,
  Transaction,
  UUID,
} from '@/src/types';

export type TaskCreateInput = {
  title: string;
  description?: string;
  dueDate?: string | null;
  importance?: 1 | 2 | 3 | 4 | 5;
  urgency?: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes?: number;
  project?: string;
  tags?: string[];
  subtasks?: Subtask[];
  recurrence?: Task['recurrence'];
  status?: TaskStatus;
  quadrant?: EisenhowerQuadrant;
};

interface LifeOSStore extends LifeOSStateData {
  // Navigation & transient UI state (kept cleanly separated)
  activeRoute: ActiveRoute;
  setActiveRoute: (route: ActiveRoute) => void;

  // Theme & Settings
  setTheme: (theme: ThemeMode) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  completeOnboarding: (payload: {
    userName: string;
    focusAreas: string[];
    firstGoalTitle?: string;
    firstHabitName?: string;
  }) => void;

  // MIT (Most Important Tasks - max 3/day)
  toggleMIT: (taskId: UUID) => void;
  addQuickMIT: (title: string) => void;

  // Task CRUD + Workflow
  addTask: (input: TaskCreateInput) => Task;
  updateTask: (taskId: UUID, updates: Partial<Task>) => void;
  deleteTask: (taskId: UUID) => void;
  setTaskStatus: (taskId: UUID, status: TaskStatus) => void;
  setTaskQuadrant: (taskId: UUID, quadrant: EisenhowerQuadrant) => void;
  toggleTaskDone: (taskId: UUID) => void;
  addSubtask: (taskId: UUID, title: string) => void;
  toggleSubtask: (taskId: UUID, subtaskId: UUID) => void;
  deleteSubtask: (taskId: UUID, subtaskId: UUID) => void;

  // Quick Add helpers for Expense & Note (used in Ctrl+K Quick Add)
  addQuickExpense: (input: {
    amount: number;
    categoryId: string;
    walletId: string;
    note: string;
    date?: string;
  }) => Transaction;
  addQuickNote: (input: {
    title: string;
    content: string;
    paraCategory: ParaCategory;
    tags?: string[];
  }) => Note;

  // Data Management (Seed / Clear / Backup / Restore)
  loadSeedData: () => void;
  clearSeedAndReset: () => void;
  exportBackupJSON: () => string;
  importBackupJSON: (rawJson: string) => { ok: boolean; error?: string };
}

const initialSeed = createSeedData();

export const useLifeOSStore = create<LifeOSStore>()(
  persist(
    (set, get) => ({
      ...initialSeed,
      activeRoute: 'dashboard',

      setActiveRoute: (route) => set({ activeRoute: route }),

      setTheme: (theme) =>
        set((state) => ({
          settings: { ...state.settings, theme },
        })),

      updateSettings: (partial) =>
        set((state) => ({
          settings: { ...state.settings, ...partial },
        })),

      completeOnboarding: ({ userName, focusAreas, firstGoalTitle, firstHabitName }) => {
        const now = getNowISO();
        const today = getTodayISO();
        set((state) => {
          const nextObjectives = [...state.objectives];
          if (firstGoalTitle && firstGoalTitle.trim()) {
            nextObjectives.unshift({
              id: generateId(),
              title: firstGoalTitle.trim(),
              description: 'Mục tiêu đầu tiên được thiết lập từ hướng dẫn khởi động.',
              cycle: 'quarter',
              cycleLabel: 'Quý này',
              startDate: today,
              endDate: today,
              keyResults: [
                {
                  id: generateId(),
                  title: 'Cột mốc hoàn thành đầu tiên',
                  currentValue: 0,
                  targetValue: 100,
                  unit: '%',
                  createdAt: now,
                  updatedAt: now,
                },
              ],
              createdAt: now,
              updatedAt: now,
            });
          }

          const nextHabits = [...state.habits];
          if (firstHabitName && firstHabitName.trim()) {
            nextHabits.unshift({
              id: generateId(),
              name: firstHabitName.trim(),
              cue: 'Vào một khung giờ cố định mỗi ngày',
              twoMinuteRule: 'Bắt đầu chỉ với 2 phút đầu tiên',
              reward: 'Ghi nhận tiến bộ mỗi ngày',
              frequencyType: 'daily',
              targetPerWeek: 7,
              specificDays: [0, 1, 2, 3, 4, 5, 6],
              completedDates: [],
              archived: false,
              createdAt: now,
              updatedAt: now,
            });
          }

          return {
            objectives: nextObjectives,
            habits: nextHabits,
            settings: {
              ...state.settings,
              userName: userName.trim() || state.settings.userName,
              focusAreas,
              onboardingCompleted: true,
            },
          };
        });
      },

      toggleMIT: (taskId) => {
        const today = getTodayISO();
        set((state) => {
          const currentIds = state.mitDate === today ? state.mitTaskIds : [];
          if (currentIds.includes(taskId)) {
            return {
              mitTaskIds: currentIds.filter((id) => id !== taskId),
              mitDate: today,
            };
          }
          if (currentIds.length >= 3) {
            return state;
          }
          return {
            mitTaskIds: [...currentIds, taskId],
            mitDate: today,
          };
        });
      },

      addQuickMIT: (title) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        const today = getTodayISO();
        const created = get().addTask({
          title: trimmed,
          dueDate: today,
          importance: 5,
          urgency: 4,
          estimatedMinutes: 45,
          status: 'todo',
          quadrant: 'q1_do',
        });
        set((state) => {
          const currentIds = state.mitDate === today ? state.mitTaskIds : [];
          if (currentIds.length >= 3) return state;
          return {
            mitTaskIds: [...currentIds, created.id],
            mitDate: today,
          };
        });
      },

      addTask: (input) => {
        const now = getNowISO();
        const importance = input.importance ?? 3;
        const urgency = input.urgency ?? 3;
        const dueDate = input.dueDate ?? null;
        const suggested = suggestQuadrant({ dueDate, importance, urgency });

        const newTask: Task = {
          id: generateId(),
          title: input.title.trim(),
          description: input.description?.trim() ?? '',
          dueDate,
          importance,
          urgency,
          estimatedMinutes: input.estimatedMinutes ?? 30,
          project: input.project?.trim() || 'Cá nhân',
          tags: input.tags ?? [],
          subtasks: input.subtasks ?? [],
          recurrence: input.recurrence ?? 'none',
          status: input.status ?? 'todo',
          quadrant: input.quadrant ?? suggested.quadrant,
          completedAt: input.status === 'done' ? now : null,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          tasks: [newTask, ...state.tasks],
        }));

        return newTask;
      },

      updateTask: (taskId, updates) => {
        const now = getNowISO();
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const nextStatus = updates.status ?? t.status;
            let completedAt = t.completedAt;
            if (updates.status === 'done' && t.status !== 'done') {
              completedAt = now;
            } else if (updates.status && updates.status !== 'done') {
              completedAt = null;
            }
            return {
              ...t,
              ...updates,
              status: nextStatus,
              completedAt,
              updatedAt: now,
            };
          }),
        }));
      },

      deleteTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== taskId),
          mitTaskIds: state.mitTaskIds.filter((id) => id !== taskId),
        }));
      },

      setTaskStatus: (taskId, status) => {
        const target = get().tasks.find((t) => t.id === taskId);
        if (!target) return;
        const wasDone = target.status === 'done';
        get().updateTask(taskId, { status });

        // Tạo bản lặp lại mới nếu task có chu kỳ lặp và vừa được hoàn thành
        if (!wasDone && status === 'done' && target.recurrence !== 'none') {
          const nextDue = getNextRecurrenceDate(target.dueDate, target.recurrence);
          get().addTask({
            title: target.title,
            description: target.description,
            dueDate: nextDue,
            importance: target.importance,
            urgency: target.urgency,
            estimatedMinutes: target.estimatedMinutes,
            project: target.project,
            tags: target.tags,
            subtasks: target.subtasks.map((s) => ({ ...s, id: generateId(), completed: false })),
            recurrence: target.recurrence,
            status: 'todo',
            quadrant: target.quadrant,
          });
        }
      },

      setTaskQuadrant: (taskId, quadrant) => {
        get().updateTask(taskId, { quadrant });
      },

      toggleTaskDone: (taskId) => {
        const task = get().tasks.find((t) => t.id === taskId);
        if (!task) return;
        const nextStatus: TaskStatus = task.status === 'done' ? 'todo' : 'done';
        get().setTaskStatus(taskId, nextStatus);
      },

      addSubtask: (taskId, title) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        const now = getNowISO();
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: [
                    ...t.subtasks,
                    { id: generateId(), title: trimmed, completed: false },
                  ],
                  updatedAt: now,
                }
              : t
          ),
        }));
      },

      toggleSubtask: (taskId, subtaskId) => {
        const now = getNowISO();
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, completed: !st.completed } : st
                  ),
                  updatedAt: now,
                }
              : t
          ),
        }));
      },

      deleteSubtask: (taskId, subtaskId) => {
        const now = getNowISO();
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.filter((st) => st.id !== subtaskId),
                  updatedAt: now,
                }
              : t
          ),
        }));
      },

      addQuickExpense: ({ amount, categoryId, walletId, note, date }) => {
        const now = getNowISO();
        const cat = get().financeCategories.find((c) => c.id === categoryId);
        const tx: Transaction = {
          id: generateId(),
          type: 'expense',
          amount: Math.max(0, Math.round(amount)),
          categoryId,
          categoryName: cat?.name ?? 'Khác',
          walletId,
          note: note.trim(),
          date: date ?? getTodayISO(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          transactions: [tx, ...state.transactions],
        }));
        return tx;
      },

      addQuickNote: ({ title, content, paraCategory, tags }) => {
        const now = getNowISO();
        const note: Note = {
          id: generateId(),
          title: title.trim() || 'Ghi chú nhanh',
          content: content.trim(),
          paraCategory,
          tags: tags ?? [],
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          notes: [note, ...state.notes],
        }));
        return note;
      },

      loadSeedData: () => {
        const currentSettings = get().settings;
        const fresh = createSeedData(currentSettings);
        set(fresh);
      },

      clearSeedAndReset: () => {
        const currentSettings = get().settings;
        const empty = createEmptyState(currentSettings);
        set(empty);
      },

      exportBackupJSON: () => {
        const state = get();
        const payload: LifeOSStateData = {
          tasks: state.tasks,
          mitTaskIds: state.mitTaskIds,
          mitDate: state.mitDate,
          habits: state.habits,
          objectives: state.objectives,
          focusSessions: state.focusSessions,
          wallets: state.wallets,
          financeCategories: state.financeCategories,
          transactions: state.transactions,
          healthLogs: state.healthLogs,
          notes: state.notes,
          weeklyReviews: state.weeklyReviews,
          settings: state.settings,
        };
        return JSON.stringify(payload, null, 2);
      },

      importBackupJSON: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson) as Partial<LifeOSStateData>;
          if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) {
            return { ok: false, error: 'Tệp sao lưu không đúng cấu trúc LifeOS.' };
          }
          set((state) => ({
            ...state,
            ...parsed,
            settings: {
              ...state.settings,
              ...(parsed.settings ?? {}),
            },
          }));
          return { ok: true };
        } catch {
          return { ok: false, error: 'Không thể đọc tệp JSON. Vui lòng kiểm tra lại.' };
        }
      },
    }),
    {
      name: 'store',
      storage: createJSONStorage(() => createRepositoryStateStorage()),
      partialize: (state) => ({
        tasks: state.tasks,
        mitTaskIds: state.mitTaskIds,
        mitDate: state.mitDate,
        habits: state.habits,
        objectives: state.objectives,
        focusSessions: state.focusSessions,
        wallets: state.wallets,
        financeCategories: state.financeCategories,
        transactions: state.transactions,
        healthLogs: state.healthLogs,
        notes: state.notes,
        weeklyReviews: state.weeklyReviews,
        settings: state.settings,
      }),
    }
  )
);

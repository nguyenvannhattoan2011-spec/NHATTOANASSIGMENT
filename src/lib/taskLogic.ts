import { EisenhowerQuadrant, Task, TaskStatus } from '@/src/types';
import { getDaysDifference, getTodayISO, isOverdueISO, isSameDayISO } from './date';

export interface TaskFilterOptions {
  search: string;
  status: TaskStatus | 'all';
  project: string | 'all';
  quadrant: EisenhowerQuadrant | 'all';
  timeframe: 'all' | 'today' | 'overdue' | 'upcoming';
}

export type TaskSortBy = 'priority' | 'dueDate' | 'createdAt' | 'estimatedMinutes';

/**
 * Tính điểm ưu tiên = (Mức quan trọng × Mức khẩn cấp) / Thời gian ước tính (quy đổi đơn vị 30 phút).
 * Giá trị càng cao thì nên làm trước (tối đa hóa tác động trên mỗi phút bỏ ra).
 */
export function calculatePriorityScore(
  task: Pick<Task, 'importance' | 'urgency' | 'estimatedMinutes'>
): number {
  const safeMinutes = Math.max(task.estimatedMinutes || 30, 5);
  const raw = (task.importance * task.urgency * 30) / safeMinutes;
  return Math.round(raw * 10) / 10;
}

/**
 * Tự động gợi ý ô Ma trận Eisenhower dựa trên hạn chót, mức quan trọng và mức khẩn cấp.
 */
export function suggestQuadrant(
  input: Pick<Task, 'dueDate' | 'importance' | 'urgency'>,
  todayISO: string = getTodayISO()
): { quadrant: EisenhowerQuadrant; reason: string } {
  const isImportant = input.importance >= 3;
  let isUrgent = input.urgency >= 4;
  let reason = '';

  if (input.dueDate) {
    const diff = getDaysDifference(input.dueDate, todayISO);
    if (diff <= 0) {
      isUrgent = true;
      reason = diff < 0 ? 'Đã quá hạn chót' : 'Đến hạn hôm nay';
    } else if (diff <= 2) {
      isUrgent = true;
      reason = `Còn ${diff} ngày tới hạn`;
    } else if (!isUrgent) {
      reason = `Hạn còn ${diff} ngày`;
    }
  }

  if (!reason) {
    reason = isUrgent ? 'Mức khẩn cấp cao' : 'Chưa gấp về thời gian';
  }

  if (isImportant && isUrgent) {
    return { quadrant: 'q1_do', reason: `Quan trọng · ${reason}` };
  }
  if (isImportant && !isUrgent) {
    return { quadrant: 'q2_schedule', reason: `Quan trọng · ${reason}` };
  }
  if (!isImportant && isUrgent) {
    return { quadrant: 'q3_delegate', reason: `Ít quan trọng · ${reason}` };
  }
  return { quadrant: 'q4_eliminate', reason: `Ít quan trọng · ${reason}` };
}

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; shortLabel: string; description: string }
> = {
  inbox: {
    label: 'Inbox',
    shortLabel: 'Inbox',
    description: 'Ghi nhanh, chờ phân loại',
  },
  todo: {
    label: 'Cần làm',
    shortLabel: 'Cần làm',
    description: 'Sẵn sàng thực hiện',
  },
  in_progress: {
    label: 'Đang làm',
    shortLabel: 'Đang làm',
    description: 'Đang tập trung xử lý',
  },
  waiting: {
    label: 'Chờ phản hồi',
    shortLabel: 'Chờ',
    description: 'Đợi người khác hoặc điều kiện',
  },
  done: {
    label: 'Hoàn thành',
    shortLabel: 'Xong',
    description: 'Đã hoàn tất',
  },
};

export const QUADRANT_META: Record<
  EisenhowerQuadrant,
  {
    title: string;
    subtitle: string;
    actionHint: string;
    accentText: string;
    borderAccent: string;
  }
> = {
  q1_do: {
    title: 'Q1 · Làm ngay',
    subtitle: 'Quan trọng & Khẩn cấp',
    actionHint: 'Xử lý ưu tiên cao nhất hôm nay',
    accentText: 'text-rose-600 dark:text-rose-400',
    borderAccent: 'border-rose-200 dark:border-rose-900/60',
  },
  q2_schedule: {
    title: 'Q2 · Lên lịch',
    subtitle: 'Quan trọng & Không khẩn cấp',
    actionHint: 'Đầu tư cho mục tiêu dài hạn',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    borderAccent: 'border-indigo-200 dark:border-indigo-900/60',
  },
  q3_delegate: {
    title: 'Q3 · Ủy quyền / Gọn nhanh',
    subtitle: 'Không quan trọng & Khẩn cấp',
    actionHint: 'Giao việc hoặc xử lý theo lô',
    accentText: 'text-amber-600 dark:text-amber-400',
    borderAccent: 'border-amber-200 dark:border-amber-900/60',
  },
  q4_eliminate: {
    title: 'Q4 · Cân nhắc bỏ',
    subtitle: 'Không quan trọng & Không khẩn cấp',
    actionHint: 'Hoãn lại hoặc loại bỏ để nhẹ đầu',
    accentText: 'text-slate-600 dark:text-slate-400',
    borderAccent: 'border-slate-200 dark:border-slate-800',
  },
};

export function filterTasks(
  tasks: Task[],
  filters: TaskFilterOptions,
  todayISO: string = getTodayISO()
): Task[] {
  const query = filters.search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (filters.status !== 'all' && task.status !== filters.status) {
      return false;
    }
    if (filters.project !== 'all' && task.project !== filters.project) {
      return false;
    }
    if (filters.quadrant !== 'all' && task.quadrant !== filters.quadrant) {
      return false;
    }
    if (filters.timeframe === 'today') {
      if (!isSameDayISO(task.dueDate, todayISO)) return false;
    } else if (filters.timeframe === 'overdue') {
      if (task.status === 'done' || !isOverdueISO(task.dueDate, todayISO)) return false;
    } else if (filters.timeframe === 'upcoming') {
      if (!task.dueDate || task.dueDate.slice(0, 10) <= todayISO) return false;
    }

    if (query) {
      const hay = [
        task.title,
        task.description,
        task.project,
        ...task.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

export function sortTasks(tasks: Task[], sortBy: TaskSortBy): Task[] {
  const copy = [...tasks];
  copy.sort((a, b) => {
    // Luôn đưa việc đã xong xuống cuối nếu không lọc riêng
    if (a.status === 'done' && b.status !== 'done') return 1;
    if (a.status !== 'done' && b.status === 'done') return -1;

    if (sortBy === 'priority') {
      const diff = calculatePriorityScore(b) - calculatePriorityScore(a);
      if (diff !== 0) return diff;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    }

    if (sortBy === 'dueDate') {
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return calculatePriorityScore(b) - calculatePriorityScore(a);
    }

    if (sortBy === 'estimatedMinutes') {
      return a.estimatedMinutes - b.estimatedMinutes;
    }

    return b.createdAt.localeCompare(a.createdAt);
  });
  return copy;
}

export function getUniqueProjects(tasks: Task[]): string[] {
  const set = new Set<string>();
  tasks.forEach((t) => {
    if (t.project.trim()) set.add(t.project.trim());
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
}

import { FocusSession, Habit, Objective, Task, Transaction } from '@/src/types';
import {
  extractDateOnly,
  formatShortDayVN,
  formatWeekdayShortVN,
  getLastNDaysISO,
  getTodayISO,
  isOverdueISO,
  isSameDayISO,
} from './date';

export interface DashboardSummary {
  tasksTodayTotal: number;
  tasksTodayDone: number;
  overdueCount: number;
  inboxCount: number;
  habitsTodayDone: number;
  habitsTodayTotal: number;
  habitsPercent: number;
  monthlyExpenseVND: number;
  monthlyIncomeVND: number;
  focusHoursToday: number;
  focusMinutesToday: number;
  goalsProgressPercent: number;
  activeObjectivesCount: number;
}

export interface ProductivityDayPoint {
  date: string;
  label: string;
  fullDate: string;
  completedTasks: number;
  focusMinutes: number;
}

export interface CategoryExpensePoint {
  categoryName: string;
  amount: number;
  percent: number;
}

export function computeDashboardSummary(
  tasks: Task[],
  habits: Habit[],
  transactions: Transaction[],
  focusSessions: FocusSession[],
  objectives: Objective[],
  todayISO: string = getTodayISO()
): DashboardSummary {
  const todayTasks = tasks.filter(
    (t) =>
      isSameDayISO(t.dueDate, todayISO) ||
      (t.status === 'done' && isSameDayISO(t.completedAt, todayISO))
  );
  const tasksTodayTotal = todayTasks.length;
  const tasksTodayDone = todayTasks.filter((t) => t.status === 'done').length;

  const overdueCount = tasks.filter(
    (t) => t.status !== 'done' && isOverdueISO(t.dueDate, todayISO)
  ).length;
  const inboxCount = tasks.filter((t) => t.status === 'inbox').length;

  const activeHabits = habits.filter((h) => !h.archived);
  const habitsTodayTotal = activeHabits.length;
  const habitsTodayDone = activeHabits.filter((h) =>
    h.completedDates.includes(todayISO)
  ).length;
  const habitsPercent =
    habitsTodayTotal > 0 ? Math.round((habitsTodayDone / habitsTodayTotal) * 100) : 0;

  const currentMonthPrefix = todayISO.slice(0, 7); // YYYY-MM
  const monthlyExpenseVND = transactions
    .filter((tr) => tr.type === 'expense' && tr.date.startsWith(currentMonthPrefix))
    .reduce((sum, tr) => sum + tr.amount, 0);
  const monthlyIncomeVND = transactions
    .filter((tr) => tr.type === 'income' && tr.date.startsWith(currentMonthPrefix))
    .reduce((sum, tr) => sum + tr.amount, 0);

  const focusMinutesToday = focusSessions
    .filter((s) => s.mode === 'focus' && isSameDayISO(s.startedAt, todayISO))
    .reduce((sum, s) => sum + s.durationMinutes, 0);
  const focusHoursToday = Math.round((focusMinutesToday / 60) * 10) / 10;

  let goalsProgressPercent = 0;
  if (objectives.length > 0) {
    const objAverages = objectives.map((obj) => {
      if (obj.keyResults.length === 0) return 0;
      const sumKR = obj.keyResults.reduce((acc, kr) => {
        if (kr.targetValue <= 0) return acc;
        return acc + Math.min(1, Math.max(0, kr.currentValue / kr.targetValue));
      }, 0);
      return (sumKR / obj.keyResults.length) * 100;
    });
    goalsProgressPercent = Math.round(
      objAverages.reduce((a, b) => a + b, 0) / objectives.length
    );
  }

  return {
    tasksTodayTotal,
    tasksTodayDone,
    overdueCount,
    inboxCount,
    habitsTodayDone,
    habitsTodayTotal,
    habitsPercent,
    monthlyExpenseVND,
    monthlyIncomeVND,
    focusHoursToday,
    focusMinutesToday,
    goalsProgressPercent,
    activeObjectivesCount: objectives.length,
  };
}

export function getProductivity7Days(
  tasks: Task[],
  focusSessions: FocusSession[],
  todayISO: string = getTodayISO()
): ProductivityDayPoint[] {
  const days = getLastNDaysISO(7, todayISO);
  return days.map((date) => {
    const completedTasks = tasks.filter(
      (t) => t.status === 'done' && extractDateOnly(t.completedAt) === date
    ).length;

    const focusMinutes = focusSessions
      .filter((s) => s.mode === 'focus' && extractDateOnly(s.startedAt) === date)
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    return {
      date,
      label: formatWeekdayShortVN(date),
      fullDate: formatShortDayVN(date),
      completedTasks,
      focusMinutes,
    };
  });
}

export function getMonthlyExpensesByCategory(
  transactions: Transaction[],
  todayISO: string = getTodayISO()
): CategoryExpensePoint[] {
  const currentMonthPrefix = todayISO.slice(0, 7);
  const monthlyExpenses = transactions.filter(
    (tr) => tr.type === 'expense' && tr.date.startsWith(currentMonthPrefix)
  );

  const total = monthlyExpenses.reduce((sum, t) => sum + t.amount, 0);
  if (total === 0) return [];

  const byCat = new Map<string, number>();
  monthlyExpenses.forEach((tr) => {
    const key = tr.categoryName || 'Khác';
    byCat.set(key, (byCat.get(key) ?? 0) + tr.amount);
  });

  return Array.from(byCat.entries())
    .map(([categoryName, amount]) => ({
      categoryName,
      amount,
      percent: Math.round((amount / total) * 100),
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);
}

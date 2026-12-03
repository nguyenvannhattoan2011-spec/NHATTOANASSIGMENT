import { format, parseISO, subDays, addDays, addWeeks, addMonths, isValid } from 'date-fns';
import { vi } from 'date-fns/locale';

export const VN_TIMEZONE = 'Asia/Ho_Chi_Minh';

/**
 * Lấy thời điểm hiện tại theo múi giờ Asia/Ho_Chi_Minh dưới dạng thành phần ngày/giờ.
 */
export function getVNDateParts(date: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  isoDate: string;
} {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: VN_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const year = Number(get('year'));
  const month = Number(get('month'));
  const day = Number(get('day'));
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));

  return {
    year,
    month,
    day,
    hour,
    minute,
    isoDate: `${get('year')}-${get('month')}-${get('day')}`,
  };
}

export function getTodayISO(): string {
  return getVNDateParts().isoDate;
}

export function getNowISO(): string {
  return new Date().toISOString();
}

export function getGreetingVN(userName?: string): string {
  const { hour } = getVNDateParts();
  let greeting = 'Xin chào';
  if (hour >= 5 && hour < 11) {
    greeting = 'Chào buổi sáng';
  } else if (hour >= 11 && hour < 14) {
    greeting = 'Chào buổi trưa';
  } else if (hour >= 14 && hour < 18) {
    greeting = 'Chào buổi chiều';
  } else {
    greeting = 'Chào buổi tối';
  }
  return userName && userName.trim() ? `${greeting}, ${userName.trim()}` : greeting;
}

export function formatTodayHeaderVN(): string {
  const iso = getTodayISO();
  const parsed = parseISO(iso);
  if (!isValid(parsed)) return iso;
  const formatted = format(parsed, "EEEE, 'ngày' d 'tháng' M, yyyy", { locale: vi });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function extractDateOnly(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  return dateStr.slice(0, 10);
}

export function isSameDayISO(a: string | null | undefined, b: string | null | undefined): boolean {
  const da = extractDateOnly(a);
  const db = extractDateOnly(b);
  if (!da || !db) return false;
  return da === db;
}

export function isOverdueISO(dueDate: string | null | undefined, todayISO: string = getTodayISO()): boolean {
  const dateOnly = extractDateOnly(dueDate);
  if (!dateOnly) return false;
  return dateOnly < todayISO;
}

export function getDaysDifference(targetDateStr: string, fromDateStr: string = getTodayISO()): number {
  const t = parseISO(targetDateStr.slice(0, 10));
  const f = parseISO(fromDateStr.slice(0, 10));
  if (!isValid(t) || !isValid(f)) return 999;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((t.getTime() - f.getTime()) / msPerDay);
}

export function formatDeadlineVN(dueDate: string | null): string {
  if (!dueDate) return 'Không có hạn';
  const today = getTodayISO();
  const dateOnly = dueDate.slice(0, 10);
  const diff = getDaysDifference(dateOnly, today);

  const timePart = dueDate.length > 10 ? ` · ${dueDate.slice(11, 16)}` : '';

  if (diff === 0) return `Hôm nay${timePart}`;
  if (diff === 1) return `Ngày mai${timePart}`;
  if (diff === -1) return `Hôm qua${timePart}`;
  if (diff < -1) return `Trễ ${Math.abs(diff)} ngày`;
  if (diff <= 6) {
    const parsed = parseISO(dateOnly);
    return `${format(parsed, 'EEEE', { locale: vi })}${timePart}`;
  }
  const parsed = parseISO(dateOnly);
  if (!isValid(parsed)) return dueDate;
  return `${format(parsed, 'dd/MM/yyyy', { locale: vi })}${timePart}`;
}

export function getLastNDaysISO(days: number, fromDateStr: string = getTodayISO()): string[] {
  const base = parseISO(fromDateStr);
  const list: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    list.push(format(subDays(base, i), 'yyyy-MM-dd'));
  }
  return list;
}

export function formatShortDayVN(isoDate: string): string {
  const parsed = parseISO(isoDate);
  if (!isValid(parsed)) return isoDate;
  return format(parsed, 'dd/MM', { locale: vi });
}

export function formatWeekdayShortVN(isoDate: string): string {
  const parsed = parseISO(isoDate);
  if (!isValid(parsed)) return isoDate;
  const day = parsed.getDay();
  return day === 0 ? 'CN' : `T${day + 1}`;
}

export function getNextRecurrenceDate(
  currentDue: string | null,
  rule: 'none' | 'daily' | 'weekly' | 'monthly'
): string | null {
  if (rule === 'none') return null;
  const baseStr = currentDue ? currentDue.slice(0, 10) : getTodayISO();
  const base = parseISO(baseStr);
  if (!isValid(base)) return null;
  let next: Date;
  if (rule === 'daily') next = addDays(base, 1);
  else if (rule === 'weekly') next = addWeeks(base, 1);
  else next = addMonths(base, 1);

  const timeSuffix = currentDue && currentDue.length > 10 ? currentDue.slice(10) : '';
  return `${format(next, 'yyyy-MM-dd')}${timeSuffix}`;
}

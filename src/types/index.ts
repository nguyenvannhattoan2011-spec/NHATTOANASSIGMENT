export type UUID = string;

export interface BaseEntity {
  id: UUID;
  createdAt: string; // ISO 8601 string
  updatedAt: string; // ISO 8601 string
}

// ==========================================
// 1. Tasks (GTD + Eisenhower)
// ==========================================
export type TaskStatus = 'inbox' | 'todo' | 'in_progress' | 'waiting' | 'done';

export type EisenhowerQuadrant =
  | 'q1_do'       // Quan trọng & Khẩn cấp
  | 'q2_schedule' // Quan trọng & Không khẩn cấp
  | 'q3_delegate' // Không quan trọng & Khẩn cấp
  | 'q4_eliminate'; // Không quan trọng & Không khẩn cấp

export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'monthly';

export interface Subtask {
  id: UUID;
  title: string;
  completed: boolean;
}

export interface Task extends BaseEntity {
  title: string;
  description: string;
  dueDate: string | null; // YYYY-MM-DD or YYYY-MM-DDTHH:mm
  importance: 1 | 2 | 3 | 4 | 5;
  urgency: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
  project: string;
  tags: string[];
  subtasks: Subtask[];
  recurrence: RecurrenceRule;
  status: TaskStatus;
  quadrant: EisenhowerQuadrant;
  completedAt: string | null;
  linkedKeyResultId?: UUID | null;
  scheduledStart?: string | null; // ISO datetime for time-blocking
}

// ==========================================
// 2. Habits (Atomic Habits)
// ==========================================
export type HabitFrequencyType = 'daily' | 'weekly_count' | 'specific_days';

export interface Habit extends BaseEntity {
  name: string;
  cue: string;
  twoMinuteRule: string;
  reward: string;
  frequencyType: HabitFrequencyType;
  targetPerWeek: number;
  specificDays: number[]; // 0=CN, 1=T2 ... 6=T7
  completedDates: string[]; // YYYY-MM-DD in Asia/Ho_Chi_Minh
  linkedKeyResultId?: UUID | null;
  archived: boolean;
}

// ==========================================
// 3. Goals (OKR)
// ==========================================
export type GoalCycle = 'quarter' | 'year';

export interface KeyResult extends BaseEntity {
  title: string;
  currentValue: number;
  targetValue: number;
  unit: string;
}

export interface Objective extends BaseEntity {
  title: string;
  description: string;
  cycle: GoalCycle;
  cycleLabel: string; // e.g., "Q4 2026" or "2026"
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  keyResults: KeyResult[];
}

// ==========================================
// 4. Focus (Pomodoro)
// ==========================================
export interface FocusSession extends BaseEntity {
  taskId: UUID | null;
  taskTitle: string;
  durationMinutes: number;
  startedAt: string; // ISO
  endedAt: string;   // ISO
  mode: 'focus' | 'short_break' | 'long_break';
}

// ==========================================
// 5. Personal Finance (VND)
// ==========================================
export type TransactionType = 'expense' | 'income' | 'transfer';
export type BudgetBucket = 'needs' | 'wants' | 'savings';

export interface Wallet extends BaseEntity {
  name: string;
  type: 'cash' | 'bank' | 'ewallet';
  initialBalance: number;
}

export interface FinanceCategory extends BaseEntity {
  name: string;
  type: 'expense' | 'income';
  bucket: BudgetBucket;
  monthlyLimit: number;
}

export interface Transaction extends BaseEntity {
  type: TransactionType;
  amount: number; // VND integer
  categoryId: UUID;
  categoryName: string;
  walletId: UUID;
  note: string;
  date: string; // YYYY-MM-DD
}

export interface BudgetAllocation {
  needs: number;   // default 50
  wants: number;   // default 30
  savings: number; // default 20
}

// ==========================================
// 6. Health & Wellness
// ==========================================
export interface HealthLog extends BaseEntity {
  date: string; // YYYY-MM-DD
  sleepHours: number;
  bedTime: string;
  wakeTime: string;
  waterMl: number;
  exerciseMinutes: number;
  weightKg: number | null;
  mood: 1 | 2 | 3 | 4 | 5;
  energy: 1 | 2 | 3 | 4 | 5;
  note: string;
}

// ==========================================
// 7. Notes & Journal (PARA)
// ==========================================
export type ParaCategory = 'projects' | 'areas' | 'resources' | 'archive';

export interface Note extends BaseEntity {
  title: string;
  content: string;
  paraCategory: ParaCategory;
  tags: string[];
  linkedTaskId?: UUID | null;
  linkedObjectiveId?: UUID | null;
  isDailyJournal?: boolean;
  journalData?: {
    date: string;
    gratitude: [string, string, string];
    learned: string;
    tomorrowPriority: string;
  };
}

// ==========================================
// 8. Weekly Review
// ==========================================
export interface WeeklyReview extends BaseEntity {
  weekStartDate: string; // YYYY-MM-DD
  inboxCleared: boolean;
  highlights: string;
  lessons: string;
  nextWeekFocus: string;
  completedAt: string | null;
}

// ==========================================
// 9. App Settings, MITs & Navigation
// ==========================================
export type ThemeMode = 'light' | 'dark' | 'system';
export type WeekStartDay = 0 | 1; // 0 = Chủ nhật, 1 = Thứ Hai

export type ActiveRoute = 'dashboard' | 'tasks' | 'settings';

export interface AppSettings {
  theme: ThemeMode;
  language: 'vi';
  currency: 'VND';
  weekStartDay: WeekStartDay;
  aiEnabled: boolean;
  notificationsEnabled: boolean;
  userName: string;
  focusAreas: string[];
  onboardingCompleted: boolean;
  hasSeedData: boolean;
  budgetAllocation: BudgetAllocation;
}

export interface LifeOSStateData {
  tasks: Task[];
  mitTaskIds: UUID[]; // Max 3 Most Important Tasks for today
  mitDate: string;    // YYYY-MM-DD (resets or carries over gracefully)
  habits: Habit[];
  objectives: Objective[];
  focusSessions: FocusSession[];
  wallets: Wallet[];
  financeCategories: FinanceCategory[];
  transactions: Transaction[];
  healthLogs: HealthLog[];
  notes: Note[];
  weeklyReviews: WeeklyReview[];
  settings: AppSettings;
}

import React, { useEffect, useRef, useState } from 'react';
import { addDays, format, parseISO } from 'date-fns';
import { CheckSquare, FileText, Wallet, X } from 'lucide-react';
import { formatVND, parseVNDInput } from '@/src/lib/currency';
import { getTodayISO } from '@/src/lib/date';
import { QUADRANT_META, suggestQuadrant } from '@/src/lib/taskLogic';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';
import { ParaCategory, TaskStatus } from '@/src/types';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'task' | 'expense' | 'note';
  onNotify?: (message: string) => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'task',
  onNotify,
}) => {
  const [tab, setTab] = useState<'task' | 'expense' | 'note'>(defaultTab);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const addTask = useLifeOSStore((s) => s.addTask);
  const addQuickExpense = useLifeOSStore((s) => s.addQuickExpense);
  const addQuickNote = useLifeOSStore((s) => s.addQuickNote);
  const financeCategories = useLifeOSStore((s) => s.financeCategories);
  const wallets = useLifeOSStore((s) => s.wallets);

  const today = getTodayISO();
  const tomorrow = format(addDays(parseISO(today), 1), 'yyyy-MM-dd');

  // Task fields
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState<string>(today);
  const [taskImportance, setTaskImportance] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [taskUrgency, setTaskUrgency] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [taskMinutes, setTaskMinutes] = useState<number>(30);
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('todo');
  const [taskProject, setTaskProject] = useState('Cá nhân');

  // Expense fields
  const expenseCategories = financeCategories.filter((c) => c.type === 'expense');
  const [amountRaw, setAmountRaw] = useState('');
  const [categoryId, setCategoryId] = useState(expenseCategories[0]?.id ?? '');
  const [walletId, setWalletId] = useState(wallets[0]?.id ?? '');
  const [expenseNote, setExpenseNote] = useState('');
  const [expenseDate, setExpenseDate] = useState(today);

  // Note fields
  const [noteTitle, setNoteTitle] = useState('');
  const [notePara, setNotePara] = useState<ParaCategory>('projects');
  const [noteContent, setNoteContent] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTab(defaultTab);
      setTimeout(() => titleInputRef.current?.focus(), 40);
    }
  }, [isOpen, defaultTab]);

  useEffect(() => {
    if (!categoryId && expenseCategories[0]?.id) {
      setCategoryId(expenseCategories[0].id);
    }
    if (!walletId && wallets[0]?.id) {
      setWalletId(wallets[0].id);
    }
  }, [categoryId, walletId, expenseCategories, wallets]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const suggested = suggestQuadrant({
    dueDate: taskDue || null,
    importance: taskImportance,
    urgency: taskUrgency,
  });

  const parsedAmount = parseVNDInput(amountRaw);

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addTask({
      title: taskTitle.trim(),
      dueDate: taskDue || null,
      importance: taskImportance,
      urgency: taskUrgency,
      estimatedMinutes: taskMinutes,
      status: taskStatus,
      project: taskProject || 'Cá nhân',
      quadrant: suggested.quadrant,
    });
    setTaskTitle('');
    onNotify?.('Đã thêm công việc mới');
    onClose();
  };

  const handleSubmitExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0 || !categoryId || !walletId) return;
    addQuickExpense({
      amount: parsedAmount,
      categoryId,
      walletId,
      note: expenseNote || 'Chi tiêu nhanh',
      date: expenseDate || today,
    });
    setAmountRaw('');
    setExpenseNote('');
    onNotify?.(`Đã ghi chi tiêu ${formatVND(parsedAmount)}`);
    onClose();
  };

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteContent.trim()) return;
    addQuickNote({
      title: noteTitle.trim() || 'Ghi chú nhanh',
      content: noteContent.trim(),
      paraCategory: notePara,
    });
    setNoteTitle('');
    setNoteContent('');
    onNotify?.('Đã lưu ghi chú mới');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Thêm nhanh"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-4 pt-12 backdrop-blur-xs sm:pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header & Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setTab('task')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'task'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <CheckSquare className="h-3.5 w-3.5" />
              <span>Công việc</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('expense')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'expense'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Wallet className="h-3.5 w-3.5" />
              <span>Chi tiêu</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('note')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'note'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Ghi chú</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại thêm nhanh"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Forms */}
        {tab === 'task' && (
          <form onSubmit={handleSubmitTask} className="space-y-4 p-5">
            <div>
              <label htmlFor="qa-task-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Tên công việc
              </label>
              <input
                ref={titleInputRef}
                id="qa-task-title"
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Ví dụ: Gửi báo cáo tiến độ tuần cho khách hàng"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="qa-task-due" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Hạn chót
                </label>
                <input
                  id="qa-task-due"
                  type="date"
                  value={taskDue}
                  onChange={(e) => setTaskDue(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() => setTaskDue(today)}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    Hôm nay
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setTaskDue(tomorrow)}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    Ngày mai
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setTaskDue('')}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    Không hạn
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="qa-task-status" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Trạng thái ban đầu
                </label>
                <select
                  id="qa-task-status"
                  value={taskStatus}
                  onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="inbox">Inbox (Chờ phân loại)</option>
                  <option value="todo">Cần làm</option>
                  <option value="in_progress">Đang làm</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="qa-task-imp" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Quan trọng (1–5)
                </label>
                <select
                  id="qa-task-imp"
                  value={taskImportance}
                  onChange={(e) => setTaskImportance(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {[5, 4, 3, 2, 1].map((v) => (
                    <option key={v} value={v}>
                      {v} / 5
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="qa-task-urg" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Khẩn cấp (1–5)
                </label>
                <select
                  id="qa-task-urg"
                  value={taskUrgency}
                  onChange={(e) => setTaskUrgency(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {[5, 4, 3, 2, 1].map((v) => (
                    <option key={v} value={v}>
                      {v} / 5
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="qa-task-min" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Ước tính (phút)
                </label>
                <input
                  id="qa-task-min"
                  type="number"
                  min={5}
                  max={480}
                  step={5}
                  value={taskMinutes}
                  onChange={(e) => setTaskMinutes(Number(e.target.value) || 30)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
              <span>
                Gợi ý Eisenhower:{' '}
                <strong className={QUADRANT_META[suggested.quadrant].accentText}>
                  {QUADRANT_META[suggested.quadrant].title}
                </strong>
              </span>
              <span className="text-slate-500 dark:text-slate-400">{suggested.reason}</span>
            </div>

            <div>
              <label htmlFor="qa-task-project" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Dự án / Nhóm
              </label>
              <input
                id="qa-task-project"
                type="text"
                value={taskProject}
                onChange={(e) => setTaskProject(e.target.value)}
                placeholder="Cá nhân, Công việc chính, Sức khỏe..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Lưu công việc
              </button>
            </div>
          </form>
        )}

        {tab === 'expense' && (
          <form onSubmit={handleSubmitExpense} className="space-y-4 p-5">
            <div>
              <label htmlFor="qa-exp-amount" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Số tiền chi (VND)
              </label>
              <input
                ref={titleInputRef}
                id="qa-exp-amount"
                type="text"
                inputMode="numeric"
                required
                value={amountRaw}
                onChange={(e) => setAmountRaw(e.target.value)}
                placeholder="Ví dụ: 85000"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 font-mono text-base tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {parsedAmount > 0 && (
                <p className="mt-1 text-xs font-medium tabular-nums text-indigo-600 dark:text-indigo-400">
                  Hiển thị: {formatVND(parsedAmount)}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="qa-exp-cat" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Danh mục
                </label>
                <select
                  id="qa-exp-cat"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {expenseCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="qa-exp-wallet" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Ví thanh toán
                </label>
                <select
                  id="qa-exp-wallet"
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="qa-exp-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Ngày giao dịch
                </label>
                <input
                  id="qa-exp-date"
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="qa-exp-note" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Ghi chú
                </label>
                <input
                  id="qa-exp-note"
                  type="text"
                  value={expenseNote}
                  onChange={(e) => setExpenseNote(e.target.value)}
                  placeholder="Ăn trưa, cà phê..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={parsedAmount <= 0}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
              >
                Lưu chi tiêu
              </button>
            </div>
          </form>
        )}

        {tab === 'note' && (
          <form onSubmit={handleSubmitNote} className="space-y-4 p-5">
            <div>
              <label htmlFor="qa-note-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Tiêu đề ghi chú
              </label>
              <input
                ref={titleInputRef}
                id="qa-note-title"
                type="text"
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Ý tưởng mới, tóm tắt cuộc họp..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="qa-note-para" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Phân loại PARA
              </label>
              <select
                id="qa-note-para"
                value={notePara}
                onChange={(e) => setNotePara(e.target.value as ParaCategory)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="projects">Projects (Dự án đang chạy)</option>
                <option value="areas">Areas (Lĩnh vực trách nhiệm)</option>
                <option value="resources">Resources (Tài nguyên tham khảo)</option>
                <option value="archive">Archive (Lưu trữ)</option>
              </select>
            </div>

            <div>
              <label htmlFor="qa-note-content" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Nội dung (Markdown)
              </label>
              <textarea
                id="qa-note-content"
                rows={4}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Ghi lại nội dung chính..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                Lưu ghi chú
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

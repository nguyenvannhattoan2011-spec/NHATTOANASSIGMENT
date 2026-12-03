import React, { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { useLifeOSStore } from '@/src/store/useLifeOSStore';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const AREA_OPTIONS = [
  'Công việc & Sự nghiệp',
  'Sức khỏe & Thói quen',
  'Tài chính cá nhân',
  'Học tập & Ngoại ngữ',
  'Gia đình & Mối quan hệ',
  'Dự án sáng tạo',
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onNotify,
}) => {
  const settings = useLifeOSStore((s) => s.settings);
  const completeOnboarding = useLifeOSStore((s) => s.completeOnboarding);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [userName, setUserName] = useState(settings.userName || '');
  const [selectedAreas, setSelectedAreas] = useState<string[]>(
    settings.focusAreas.length > 0 ? settings.focusAreas : ['Công việc & Sự nghiệp', 'Sức khỏe & Thói quen']
  );
  const [goalTitle, setGoalTitle] = useState('');
  const [habitName, setHabitName] = useState('');

  if (!isOpen) return null;

  const toggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const handleFinish = () => {
    completeOnboarding({
      userName,
      focusAreas: selectedAreas,
      firstGoalTitle: goalTitle,
      firstHabitName: habitName,
    });
    onNotify?.('Đã hoàn tất thiết lập cá nhân hóa LifeOS');
    setStep(1);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Thiết lập LifeOS 3 bước"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            Bước {step} / 3
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thiết lập"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step
                  ? 'bg-indigo-600 dark:bg-indigo-500'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="mt-5 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Chọn lĩnh vực bạn muốn ưu tiên
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                LifeOS sẽ cá nhân hóa lời chào và gợi ý hành động hằng ngày cho bạn.
              </p>
            </div>

            <div>
              <label htmlFor="ob-name" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Tên gọi của bạn
              </label>
              <input
                id="ob-name"
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Ví dụ: Minh, Lan, Hoàng..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Lĩnh vực trọng tâm
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {AREA_OPTIONS.map((area) => {
                  const selected = selectedAreas.includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleArea(area)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{area}</span>
                      {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <span>Tiếp theo</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-5 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Đặt 1 mục tiêu đầu tiên
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Một mục tiêu rõ ràng cho quý này giúp mọi công việc hằng ngày đi đúng hướng.
              </p>
            </div>

            <div>
              <label htmlFor="ob-goal" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Mục tiêu của bạn (có thể bỏ qua nếu đã có)
              </label>
              <input
                id="ob-goal"
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Ví dụ: Đạt IELTS 7.0 hoặc Tiết kiệm 50 triệu VND"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Quay lại
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <span>Tiếp theo</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-5 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Tạo 1 thói quen nền tảng
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Bắt đầu thật nhỏ theo quy tắc 2 phút để duy trì đều đặn mỗi ngày.
              </p>
            </div>

            <div>
              <label htmlFor="ob-habit" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Thói quen hằng ngày
              </label>
              <input
                id="ob-habit"
                type="text"
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                placeholder="Ví dụ: Đọc 10 trang sách trước khi ngủ"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Quay lại
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Check className="h-4 w-4" />
                <span>Hoàn tất thiết lập</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import { BarChart3 } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { LessonId, LessonProgress } from '../types/lesson';

interface HeaderProps {
  activeLessonId: LessonId;
  lessonsProgress: Record<LessonId, LessonProgress>;
  onSelectLesson: (id: LessonId) => void;
  onOpenProgress: () => void;
}

export function Header({
  activeLessonId,
  lessonsProgress,
  onSelectLesson,
  onOpenProgress,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectLesson(1)}
          className="font-display text-left text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:text-xl"
        >
          감염병 예방 학습실
        </button>

        {/* Zone 2: 4 single-line lesson navigation links */}
        <nav
          aria-label="차시 선택"
          className="hidden md:flex items-center gap-5 lg:gap-7"
        >
          {LESSONS.map((lesson) => {
            const isActive = lesson.id === activeLessonId;
            const quizDone = Boolean(lessonsProgress[lesson.id]?.quizAttempt);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onSelectLesson(lesson.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[44px] items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  isActive
                    ? 'text-teal-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{lesson.shortLabel}</span>
                {quizDone && (
                  <span className="text-xs text-teal-600" aria-label="퀴즈 완료">
                    ✓
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[11px] h-0.5 bg-teal-600"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenProgress}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 active:scale-[0.99] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>학습 현황</span>
          </button>
        </div>
      </div>

      {/* Tablet portrait / narrow mobile fallback lesson bar */}
      <nav
        aria-label="모바일 차시 선택"
        className="flex md:hidden items-center gap-2 overflow-x-auto border-t border-slate-100 px-4 py-2"
      >
        {LESSONS.map((lesson) => {
          const isActive = lesson.id === activeLessonId;
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => onSelectLesson(lesson.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-teal-50 text-teal-800 font-semibold ring-1 ring-teal-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {lesson.shortLabel}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

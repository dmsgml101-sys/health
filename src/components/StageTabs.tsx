import { CheckCircle2 } from 'lucide-react';
import { STAGE_ORDER } from '../data/lessons';
import { LessonData, LessonProgress, StageId } from '../types/lesson';

interface StageTabsProps {
  lesson: LessonData;
  progress: LessonProgress;
  activeStage: StageId;
  onSelectStage: (stage: StageId) => void;
}

export function StageTabs({
  lesson,
  progress,
  activeStage,
  onSelectStage,
}: StageTabsProps) {
  const quizScoreText = progress.quizAttempt
    ? `최근 퀴즈 ${progress.quizAttempt.score}/5점`
    : '퀴즈 미응시';

  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        {/* Clean unboxed metadata with typographic separators */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 sm:text-sm">
          <span className="text-teal-700 font-semibold">{lesson.id}차시</span>
          <span aria-hidden="true">·</span>
          <span>보건 단원: 감염병 예방</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">권장 학습 {lesson.estimatedMinutes}분</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-slate-700">{quizScoreText}</span>
        </div>

        <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance] sm:text-3xl">
              {lesson.title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              {lesson.objective}
            </p>
          </div>
        </div>

        {/* 4-stage interactive segmented stepper */}
        <div
          role="tablist"
          aria-label="차시 학습 단계"
          className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5 sm:grid-cols-4"
        >
          {STAGE_ORDER.map((stage) => {
            const isActive = activeStage === stage.id;
            const isCompleted = progress.completedStages.includes(stage.id);
            return (
              <button
                key={stage.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectStage(stage.id)}
                className={`flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  isActive
                    ? 'bg-white text-teal-800 shadow-sm ring-1 ring-slate-200/80'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <span
                  className={`font-mono-num text-xs ${
                    isActive ? 'text-teal-600' : 'text-slate-400'
                  }`}
                >
                  {stage.stepNumber}
                </span>
                <span className="truncate">{stage.label}</span>
                {isCompleted && (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-teal-600"
                    aria-label="완료됨"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

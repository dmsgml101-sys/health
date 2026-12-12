import { ArrowRight, BarChart3, CheckSquare, Square, Trophy } from 'lucide-react';
import { LessonData, LessonId, LessonProgress } from '../types/lesson';

interface SummaryViewProps {
  lesson: LessonData;
  progress: LessonProgress;
  onToggleCheck: (index: number) => void;
  onNextLesson: (nextId: LessonId) => void;
  onOpenProgress: () => void;
}

export function SummaryView({
  lesson,
  progress,
  onToggleCheck,
  onNextLesson,
  onOpenProgress,
}: SummaryViewProps) {
  const checkedCount = progress.checkedItems.filter(Boolean).length;
  const quizScore = progress.quizAttempt?.score;
  const hasNextLesson = lesson.id < 4;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left 7 cols: Core summary + practical checklist */}
      <div className="space-y-6 lg:col-span-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">
            {lesson.id}차시 핵심 정리 3가지
          </h2>
          <div className="mt-4 space-y-3">
            {lesson.summaryPoints.map((point, idx) => (
              <div
                key={point.title}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <p className="text-sm font-bold text-teal-900 sm:text-base">
                  0{idx + 1}. {point.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {point.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                오늘의 건강 실천 체크리스트
              </h3>
              <p className="mt-0.5 text-sm text-slate-600">
                스스로 점검하고 실천할 항목을 눌러 체크하세요 (브라우저 자동 저장).
              </p>
            </div>
            <span className="font-mono-num text-sm font-bold text-teal-700">
              {checkedCount} / {lesson.checklist.length}
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {lesson.checklist.map((item, idx) => {
              const checked = Boolean(progress.checkedItems[idx]);
              return (
                <button
                  key={item}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggleCheck(idx)}
                  className={`flex min-h-[54px] w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    checked
                      ? 'border-teal-600 bg-teal-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                  ) : (
                    <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                  )}
                  <span className="text-sm leading-relaxed font-medium sm:text-base">
                    {item}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right 5 cols: Lesson mastery summary & navigation */}
      <aside className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
        <div className="flex items-center gap-2.5">
          <Trophy className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900">
            {lesson.id}차시 학습 달성 현황
          </h3>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-600">개념 설명 학습</span>
            <span className="font-bold text-teal-800">
              {progress.completedStages.includes('concept') ? '완료' : '진행 중'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">시뮬레이션 탐구</span>
            <span className="font-bold text-teal-800">
              {progress.simulationExplored ? '완료' : '미실행'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">확인 퀴즈 점수</span>
            <span className="font-mono-num font-bold text-slate-900">
              {quizScore !== undefined ? `${quizScore} / 5점` : '미응시'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">실천 체크리스트</span>
            <span className="font-mono-num font-bold text-slate-900">
              {checkedCount} / {lesson.checklist.length}개
            </span>
          </div>
        </div>

        {hasNextLesson ? (
          <button
            type="button"
            onClick={() => onNextLesson((lesson.id + 1) as LessonId)}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-teal-800"
          >
            <span>{lesson.id + 1}차시 학습 이어가기</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenProgress}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-teal-800"
          >
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
            <span>전체 단원 학습 결과 보기</span>
          </button>
        )}
      </aside>
    </div>
  );
}

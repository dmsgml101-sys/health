import { useState } from 'react';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { AppProgressState, LessonId } from '../types/lesson';

interface ProgressModalProps {
  isOpen: boolean;
  progress: AppProgressState;
  onClose: () => void;
  onSelectLesson: (id: LessonId) => void;
  onResetAll: () => void;
}

export function ProgressModal({
  isOpen,
  progress,
  onClose,
  onSelectLesson,
  onResetAll,
}: ProgressModalProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!isOpen) return null;

  const totalScore = LESSONS.reduce(
    (sum, lesson) => sum + (progress.lessons[lesson.id].quizAttempt?.score ?? 0),
    0
  );
  const completedQuizCount = LESSONS.filter(
    (lesson) => progress.lessons[lesson.id].quizAttempt !== null
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="progress-modal-title"
              className="font-display text-xl font-bold text-slate-900"
            >
              단원 학습 현황 (브라우저 저장)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              모든 퀴즈 점수와 체크리스트는 현재 기기의 브라우저에만 저장됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmingReset(false);
              onClose();
            }}
            aria-label="닫기"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Summary metrics */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">퀴즈 누적 점수</p>
            <p className="font-mono-num mt-1 text-2xl font-bold text-teal-800">
              {totalScore} / 20점
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">완료한 차시 퀴즈</p>
            <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
              {completedQuizCount} / 4차시
            </p>
          </div>
        </div>

        {/* Lesson list */}
        <div className="mt-5 space-y-2.5">
          {LESSONS.map((lesson) => {
            const lp = progress.lessons[lesson.id];
            const score = lp.quizAttempt?.score;
            const best = lp.quizAttempt?.bestScore;
            const checkedCount = lp.checkedItems.filter(Boolean).length;

            return (
              <div
                key={lesson.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-teal-700">{lesson.id}차시</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      시뮬레이션 {lp.simulationExplored ? '완료' : '미실행'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      실천 {checkedCount}/{lesson.checklist.length}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                    {lesson.title}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="text-right">
                    {score !== undefined ? (
                      <div className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="font-mono-num">
                          {score}/5점 (최고 {best})
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-slate-500">미응시</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      onClose();
                    }}
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                  >
                    학습하기
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Safe 2-step reset */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>저장된 기록 초기화</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-red-700">
                모든 퀴즈 점수와 체크를 지울까요?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmingReset(false);
                }}
                className="min-h-[40px] rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-700"
              >
                네, 초기화합니다
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-[40px] rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                취소
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setConfirmingReset(false);
              onClose();
            }}
            className="min-h-[44px] rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}

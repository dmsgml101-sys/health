import { useState } from 'react';
import { ArrowRight, Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { LessonData, QuizAttempt } from '../types/lesson';

interface QuizViewProps {
  lesson: LessonData;
  savedAttempt: QuizAttempt | null;
  onSaveAttempt: (answers: (number | null)[], score: number) => void;
  onGoToSummary: () => void;
}

export function QuizView({
  lesson,
  savedAttempt,
  onSaveAttempt,
  onGoToSummary,
}: QuizViewProps) {
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    savedAttempt ? [...savedAttempt.answers] : Array(5).fill(null)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showReviewAll, setShowReviewAll] = useState(() =>
    Boolean(savedAttempt)
  );

  const currentQ = lesson.quiz[currentIndex];
  const selectedChoice = answers[currentIndex];
  const answeredCount = answers.filter((a) => a !== null).length;
  const allAnswered = answeredCount === 5;

  const computedScore = answers.reduce<number>((sum, ans, idx) => {
    return sum + (ans === lesson.quiz[idx].correctIndex ? 1 : 0);
  }, 0);

  const handleSelectOption = (optIndex: number) => {
    // Allow answering once per attempt; use retry button to reset
    if (answers[currentIndex] !== null) return;

    const nextAnswers = [...answers];
    nextAnswers[currentIndex] = optIndex;
    setAnswers(nextAnswers);

    const nextAnsweredCount = nextAnswers.filter((a) => a !== null).length;
    if (nextAnsweredCount === 5) {
      const finalScore = nextAnswers.reduce<number>((sum, ans, idx) => {
        return sum + (ans === lesson.quiz[idx].correctIndex ? 1 : 0);
      }, 0);
      onSaveAttempt(nextAnswers, finalScore);
    }
  };

  const handleRetry = () => {
    setAnswers(Array(5).fill(null));
    setCurrentIndex(0);
    setShowReviewAll(false);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left 8 cols: Active question or full review */}
      <div className="space-y-5 lg:col-span-8">
        {/* Question stepper */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:px-6">
          <div className="flex items-center gap-2">
            {lesson.quiz.map((q, idx) => {
              const userAns = answers[idx];
              const isCurrent = !showReviewAll && idx === currentIndex;
              const isCorrect = userAns === q.correctIndex;
              const isWrong = userAns !== null && userAns !== q.correctIndex;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setShowReviewAll(false);
                    setCurrentIndex(idx);
                  }}
                  aria-label={`${idx + 1}번 문항`}
                  className={`font-mono-num flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border text-sm font-bold transition-colors ${
                    isCurrent
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : isCorrect
                      ? 'border-teal-300 bg-teal-50 text-teal-800'
                      : isWrong
                      ? 'border-red-300 bg-red-50 text-red-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <span className="font-mono-num text-sm font-semibold text-slate-600">
            응답 완료 {answeredCount} / 5
          </span>
        </div>

        {showReviewAll && allAnswered ? (
          <div className="space-y-4">
            {lesson.quiz.map((q, idx) => {
              const userAns = answers[idx];
              const isCorrect = userAns === q.correctIndex;
              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-xs font-bold text-slate-500">
                      문항 {idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                        isCorrect ? 'text-teal-700' : 'text-red-700'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>정답</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>오답</span>
                        </>
                      )}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">
                    {q.question}
                  </h3>
                  <div className="mt-3 space-y-1.5 text-sm">
                    <p className="text-slate-700">
                      <span className="font-semibold">내 선택:</span>{' '}
                      {userAns !== null ? q.options[userAns] : '-'}
                    </p>
                    {!isCorrect && (
                      <p className="font-semibold text-teal-800">
                        정답: {q.options[q.correctIndex]}
                      </p>
                    )}
                  </div>
                  <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
                    {q.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>{lesson.id}차시 확인 퀴즈</span>
              <span className="font-mono-num">{currentIndex + 1} / 5 문항</span>
            </div>

            <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
              {currentQ.question}
            </h2>

            <div className="mt-5 space-y-3">
              {currentQ.options.map((opt, optIdx) => {
                const isPicked = selectedChoice === optIdx;
                const isAnswer = currentQ.correctIndex === optIdx;
                const hasAnswered = selectedChoice !== null;

                let btnStyle =
                  'border-slate-200 bg-white text-slate-800 hover:border-teal-400 hover:bg-slate-50';
                if (hasAnswered) {
                  if (isAnswer) {
                    btnStyle = 'border-teal-600 bg-teal-50 text-teal-950';
                  } else if (isPicked) {
                    btnStyle = 'border-red-500 bg-red-50 text-red-950';
                  } else {
                    btnStyle = 'border-slate-200 bg-slate-50/60 text-slate-500';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(optIdx)}
                    disabled={hasAnswered}
                    className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-medium transition-colors sm:text-base ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/25 text-xs font-bold">
                        {optIdx + 1}
                      </span>
                      <span>{opt}</span>
                    </div>

                    {hasAnswered && isAnswer && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-teal-700">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        정답
                      </span>
                    )}
                    {hasAnswered && isPicked && !isAnswer && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-red-700">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        내 선택
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedChoice !== null && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold">
                  {selectedChoice === currentQ.correctIndex ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-teal-700" aria-hidden="true" />
                      <span className="text-teal-800">정답입니다!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-red-600" aria-hidden="true" />
                      <span className="text-red-700">
                        아쉬워요. 정답은 {currentQ.correctIndex + 1}번입니다.
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {currentQ.explanation}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                이전 문항
              </button>

              {currentIndex < 4 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(4, i + 1))}
                  className="min-h-[46px] rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  다음 문항
                </button>
              ) : (
                allAnswered && (
                  <button
                    type="button"
                    onClick={() => setShowReviewAll(true)}
                    className="min-h-[46px] rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    전체 채점 결과 보기
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right 4 cols: Score & local browser storage card */}
      <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-4">
        <div className="flex items-center gap-2.5">
          <Award className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900">퀴즈 점수 기록</h3>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-medium text-slate-500">현재 점수</p>
          <p className="font-mono-num mt-1 text-3xl font-bold text-slate-900">
            {allAnswered ? computedScore : '-'} <span className="text-base font-medium text-slate-500">/ 5점</span>
          </p>

          {savedAttempt && (
            <div className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-xs text-slate-600">
              <p className="tabular-nums">
                최고 점수:{' '}
                <span className="font-bold text-teal-800">
                  {savedAttempt.bestScore} / 5점
                </span>
              </p>
              <p>이 브라우저에 자동 저장되었습니다.</p>
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          {allAnswered && (
            <button
              type="button"
              onClick={() => setShowReviewAll((v) => !v)}
              className="flex min-h-[46px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              {showReviewAll ? '문항별로 다시 보기' : '5문항 전체 해설 보기'}
            </button>
          )}

          <button
            type="button"
            onClick={handleRetry}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>퀴즈 다시 풀기</span>
          </button>

          <button
            type="button"
            onClick={onGoToSummary}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <span>정리 단계로 이동</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </div>
  );
}

import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { LessonData } from '../types/lesson';
import { ChainBreakSim } from './simulations/ChainBreakSim';
import { HerdImmunitySim } from './simulations/HerdImmunitySim';
import { HygieneLabSim } from './simulations/HygieneLabSim';
import { ResponseDecisionSim } from './simulations/ResponseDecisionSim';

interface SimulationViewProps {
  lesson: LessonData;
  explored: boolean;
  onMarkExplored: () => void;
  onGoToQuiz: () => void;
}

export function SimulationView({
  lesson,
  explored,
  onMarkExplored,
  onGoToQuiz,
}: SimulationViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold text-teal-700">
            {lesson.id}차시 시뮬레이션 · 직접 조작하며 원리 확인
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            {lesson.simulationTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{lesson.simulationDescription}</p>
        </div>
        <div className="shrink-0">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <CheckCircle2
              className={`h-4 w-4 ${explored ? 'text-teal-600' : 'text-slate-300'}`}
              aria-hidden="true"
            />
            <span>{explored ? '탐구 활동 완료' : '실험을 조작해 보세요'}</span>
          </span>
        </div>
      </div>

      {lesson.id === 1 && <ChainBreakSim onInteract={onMarkExplored} />}
      {lesson.id === 2 && <HygieneLabSim onInteract={onMarkExplored} />}
      {lesson.id === 3 && <HerdImmunitySim onInteract={onMarkExplored} />}
      {lesson.id === 4 && <ResponseDecisionSim onInteract={onMarkExplored} />}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onGoToQuiz}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-teal-800 sm:w-auto"
        >
          <span>확인 퀴즈 (5문항) 풀러 가기</span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

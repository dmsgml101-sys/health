import { useEffect, useState } from 'react';
import { ConceptView } from './components/ConceptView';
import { Header } from './components/Header';
import { ProgressModal } from './components/ProgressModal';
import { QuizView } from './components/QuizView';
import { SimulationView } from './components/SimulationView';
import { StageTabs } from './components/StageTabs';
import { SummaryView } from './components/SummaryView';
import { getLessonById } from './data/lessons';
import { AppProgressState, LessonId, StageId } from './types/lesson';
import { loadProgress, resetProgress, saveProgress } from './utils/storage';

export default function App() {
  const [progress, setProgress] = useState<AppProgressState>(() => loadProgress());
  const [progressModalOpen, setProgressModalOpen] = useState(false);

  const activeLesson = getLessonById(progress.activeLessonId);
  const activeLessonProgress = progress.lessons[activeLesson.id];
  const activeStage = progress.activeStageId;

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const markStageComplete = (
    prev: AppProgressState,
    lessonId: LessonId,
    stage: StageId
  ): AppProgressState => {
    const lp = prev.lessons[lessonId];
    if (lp.completedStages.includes(stage)) return prev;
    return {
      ...prev,
      lessons: {
        ...prev.lessons,
        [lessonId]: {
          ...lp,
          completedStages: [...lp.completedStages, stage],
        },
      },
    };
  };

  const handleSelectLesson = (lessonId: LessonId) => {
    setProgress((prev) => ({
      ...prev,
      activeLessonId: lessonId,
      activeStageId: 'concept',
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStage = (stageId: StageId) => {
    setProgress((prev) => {
      let next = prev;
      if (prev.activeStageId === 'concept' && stageId !== 'concept') {
        next = markStageComplete(next, prev.activeLessonId, 'concept');
      }
      if (stageId === 'summary') {
        next = markStageComplete(next, prev.activeLessonId, 'summary');
      }
      return {
        ...next,
        activeStageId: stageId,
      };
    });
  };

  const handleGoToSimulation = () => {
    setProgress((prev) => {
      const withConcept = markStageComplete(prev, prev.activeLessonId, 'concept');
      return {
        ...withConcept,
        activeStageId: 'simulation',
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkSimulationExplored = () => {
    setProgress((prev) => {
      const lessonId = prev.activeLessonId;
      const lp = prev.lessons[lessonId];
      if (lp.simulationExplored && lp.completedStages.includes('simulation')) {
        return prev;
      }
      const nextCompleted = lp.completedStages.includes('simulation')
        ? lp.completedStages
        : [...lp.completedStages, 'simulation' as const];
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...lp,
            simulationExplored: true,
            completedStages: nextCompleted,
          },
        },
      };
    });
  };

  const handleSaveQuizAttempt = (answers: (number | null)[], score: number) => {
    setProgress((prev) => {
      const lessonId = prev.activeLessonId;
      const lp = prev.lessons[lessonId];
      const prevBest = lp.quizAttempt?.bestScore ?? 0;
      const nextCompleted = lp.completedStages.includes('quiz')
        ? lp.completedStages
        : [...lp.completedStages, 'quiz' as const];

      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: {
            ...lp,
            completedStages: nextCompleted,
            quizAttempt: {
              answers,
              score,
              bestScore: Math.max(prevBest, score),
              completedAt: new Date().toISOString(),
            },
          },
        },
      };
    });
  };

  const handleToggleChecklist = (index: number) => {
    setProgress((prev) => {
      const lessonId = prev.activeLessonId;
      const lp = prev.lessons[lessonId];
      const nextChecked = [...lp.checkedItems];
      nextChecked[index] = !nextChecked[index];
      const withSummary = markStageComplete(prev, lessonId, 'summary');
      return {
        ...withSummary,
        lessons: {
          ...withSummary.lessons,
          [lessonId]: {
            ...withSummary.lessons[lessonId],
            checkedItems: nextChecked,
          },
        },
      };
    });
  };

  const handleResetAll = () => {
    setProgress(resetProgress());
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Header
        activeLessonId={activeLesson.id}
        lessonsProgress={progress.lessons}
        onSelectLesson={handleSelectLesson}
        onOpenProgress={() => setProgressModalOpen(true)}
      />

      <StageTabs
        lesson={activeLesson}
        progress={activeLessonProgress}
        activeStage={activeStage}
        onSelectStage={handleSelectStage}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {activeStage === 'concept' && (
          <ConceptView
            lesson={activeLesson}
            onGoToSimulation={handleGoToSimulation}
          />
        )}

        {activeStage === 'simulation' && (
          <SimulationView
            lesson={activeLesson}
            explored={activeLessonProgress.simulationExplored}
            onMarkExplored={handleMarkSimulationExplored}
            onGoToQuiz={() => handleSelectStage('quiz')}
          />
        )}

        {activeStage === 'quiz' && (
          <QuizView
            key={activeLesson.id}
            lesson={activeLesson}
            savedAttempt={activeLessonProgress.quizAttempt}
            onSaveAttempt={handleSaveQuizAttempt}
            onGoToSummary={() => handleSelectStage('summary')}
          />
        )}

        {activeStage === 'summary' && (
          <SummaryView
            lesson={activeLesson}
            progress={activeLessonProgress}
            onToggleCheck={handleToggleChecklist}
            onNextLesson={handleSelectLesson}
            onOpenProgress={() => setProgressModalOpen(true)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>보건 ‘감염병 예방’ 단원 학습 앱</span>
          <span>퀴즈 점수 및 학습 기록은 현재 기기 브라우저에만 저장됩니다.</span>
        </div>
      </footer>

      <ProgressModal
        isOpen={progressModalOpen}
        progress={progress}
        onClose={() => setProgressModalOpen(false)}
        onSelectLesson={handleSelectLesson}
        onResetAll={handleResetAll}
      />
    </div>
  );
}

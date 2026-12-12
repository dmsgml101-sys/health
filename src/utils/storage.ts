import { LESSONS } from '../data/lessons';
import { AppProgressState, LessonId, LessonProgress, StageId } from '../types/lesson';

const STORAGE_KEY = 'health_infection_unit_v1';

function createInitialLessonProgress(lessonId: LessonId): LessonProgress {
  const lesson = LESSONS.find((l) => l.id === lessonId);
  const checklistLength = lesson ? lesson.checklist.length : 4;
  return {
    completedStages: [],
    simulationExplored: false,
    quizAttempt: null,
    checkedItems: Array(checklistLength).fill(false),
  };
}

export function createInitialProgress(): AppProgressState {
  return {
    version: 1,
    activeLessonId: 1,
    activeStageId: 'concept',
    lessons: {
      1: createInitialLessonProgress(1),
      2: createInitialLessonProgress(2),
      3: createInitialLessonProgress(3),
      4: createInitialLessonProgress(4),
    },
  };
}

export function loadProgress(): AppProgressState {
  const fallback = createInitialProgress();
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<AppProgressState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.lessons) {
      return fallback;
    }

    const validLessonId: LessonId =
      parsed.activeLessonId === 1 ||
      parsed.activeLessonId === 2 ||
      parsed.activeLessonId === 3 ||
      parsed.activeLessonId === 4
        ? parsed.activeLessonId
        : 1;

    const validStageId: StageId =
      parsed.activeStageId === 'concept' ||
      parsed.activeStageId === 'simulation' ||
      parsed.activeStageId === 'quiz' ||
      parsed.activeStageId === 'summary'
        ? parsed.activeStageId
        : 'concept';

    const mergedLessons: Record<LessonId, LessonProgress> = {
      1: mergeLessonProgress(1, parsed.lessons[1]),
      2: mergeLessonProgress(2, parsed.lessons[2]),
      3: mergeLessonProgress(3, parsed.lessons[3]),
      4: mergeLessonProgress(4, parsed.lessons[4]),
    };

    return {
      version: 1,
      activeLessonId: validLessonId,
      activeStageId: validStageId,
      lessons: mergedLessons,
    };
  } catch {
    return fallback;
  }
}

function mergeLessonProgress(
  lessonId: LessonId,
  incoming?: Partial<LessonProgress>
): LessonProgress {
  const base = createInitialLessonProgress(lessonId);
  if (!incoming || typeof incoming !== 'object') {
    return base;
  }
  const completedStages = Array.isArray(incoming.completedStages)
    ? incoming.completedStages.filter(
        (s): s is StageId =>
          s === 'concept' || s === 'simulation' || s === 'quiz' || s === 'summary'
      )
    : [];

  const checkedItems = Array.isArray(incoming.checkedItems)
    ? base.checkedItems.map((_, idx) => Boolean(incoming.checkedItems?.[idx]))
    : base.checkedItems;

  return {
    completedStages,
    simulationExplored: Boolean(incoming.simulationExplored),
    quizAttempt: incoming.quizAttempt ?? null,
    checkedItems,
  };
}

export function saveProgress(state: AppProgressState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function resetProgress(): AppProgressState {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

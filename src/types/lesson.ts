export type LessonId = 1 | 2 | 3 | 4;

export type StageId = 'concept' | 'simulation' | 'quiz' | 'summary';

export interface ConceptPoint {
  id: string;
  title: string;
  summary: string;
  detail: string;
  example: string;
}

export interface MisconceptionItem {
  myth: string;
  fact: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface SummaryPoint {
  title: string;
  description: string;
}

export interface LessonData {
  id: LessonId;
  shortLabel: string;
  title: string;
  subtitle: string;
  objective: string;
  estimatedMinutes: number;
  conceptIntro: string;
  conceptPoints: ConceptPoint[];
  misconception: MisconceptionItem;
  simulationTitle: string;
  simulationDescription: string;
  quiz: [QuizQuestion, QuizQuestion, QuizQuestion, QuizQuestion, QuizQuestion];
  summaryPoints: [SummaryPoint, SummaryPoint, SummaryPoint];
  checklist: string[];
}

export interface QuizAttempt {
  answers: (number | null)[];
  score: number;
  bestScore: number;
  completedAt: string;
}

export interface LessonProgress {
  completedStages: StageId[];
  simulationExplored: boolean;
  quizAttempt: QuizAttempt | null;
  checkedItems: boolean[];
}

export interface AppProgressState {
  version: number;
  activeLessonId: LessonId;
  activeStageId: StageId;
  lessons: Record<LessonId, LessonProgress>;
}

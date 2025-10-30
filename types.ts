
export enum StepType {
  LESSON = 'lesson',
  QUIZ = 'quiz',
  PROJECT = 'project',
}

export interface Step {
  type: StepType;
  title: string;
  description: string;
}

export interface Module {
  title: string;
  description: string;
  steps: Step[];
}

export interface Roadmap {
  title: string;
  description: string;
  modules: Module[];
}

export interface QuizQuestion {
    question: string;
    options: string[];
    correctAnswerIndex: number;
    explanation: string;
}

export interface QuizContent {
    title: string;
    questions: QuizQuestion[];
}

export interface LessonContent {
    title: string;
    content: string;
    imagePrompt?: string;
}

export enum AppState {
  ONBOARDING = 'ONBOARDING',
  GENERATING = 'GENERATING',
  LEARNING = 'LEARNING',
}

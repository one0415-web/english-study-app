export type Word = {
  id: string;
  term: string;
  meaning: string;
  example: string;
  known: boolean;
};

export type Sentence = {
  id: string;
  english: string;
  korean: string;
};

export type QuizStats = {
  correct: number;
  total: number;
  bestStreak: number;
};

export type DailyGoal = {
  date: string;
  quizzes: number;
  wordsLearned: number;
};

export type Progress = {
  xp: number;
  streak: number;
  lastStudyDate: string | null;
  daily: DailyGoal;
};

export type StudyData = {
  words: Word[];
  sentences: Sentence[];
  stats: QuizStats;
  progress: Progress;
};

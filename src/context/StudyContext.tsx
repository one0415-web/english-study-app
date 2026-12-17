import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { autoWordBank } from '../data/wordBank';
import { DAILY_GOALS, freshProgress, localDateKey, previousDateKey, seedData } from '../data/seed';
import { loadStudyData, saveStudyData } from '../storage';
import type { Sentence, StudyData, Word } from '../types';

export type QuizFeedback = {
  correct: boolean;
  xpGained: number;
  combo: number;
};

type StudyContextValue = {
  data: StudyData;
  ready: boolean;
  addWord: (input: Pick<Word, 'term' | 'meaning' | 'example'>) => void;
  addNextAutoWord: () => Word | null;
  hasMoreAutoWords: boolean;
  deleteWord: (id: string) => void;
  toggleWordKnown: (id: string) => void;
  addSentence: (input: Pick<Sentence, 'english' | 'korean'>) => void;
  deleteSentence: (id: string) => void;
  recordQuizResult: (correct: boolean) => QuizFeedback;
  resetQuizStats: () => void;
  level: number;
  xpInLevel: number;
  xpToNextLevel: number;
  dailyGoals: typeof DAILY_GOALS;
};

const StudyContext = createContext<StudyContextValue | null>(null);

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeTerm(term: string) {
  return term.trim().toLowerCase();
}

export function levelFromXp(xp: number) {
  return Math.floor(xp / 100) + 1;
}

function ensureDaily(progress: StudyData['progress'], today: string): StudyData['progress'] {
  if (progress.daily.date === today) return progress;
  return { ...progress, daily: { date: today, quizzes: 0, wordsLearned: 0 } };
}

function bumpStreak(progress: StudyData['progress'], today: string): StudyData['progress'] {
  if (progress.lastStudyDate === today) return progress;
  const streak = progress.lastStudyDate === previousDateKey(today) ? progress.streak + 1 : 1;
  return { ...progress, streak, lastStudyDate: today };
}

function grantStudy(progress: StudyData['progress'], xp: number, today: string): StudyData['progress'] {
  const base = bumpStreak(ensureDaily(progress, today), today);
  return { ...base, xp: base.xp + xp };
}

function appendNextAutoWord(words: Word[]): { words: Word[]; added: Word | null } {
  const existingTerms = new Set(words.map((word) => normalizeTerm(word.term)));
  const next = autoWordBank.find((word) => !existingTerms.has(normalizeTerm(word.term)));
  if (!next) return { words, added: null };
  const newWord: Word = { id: createId(), term: next.term, meaning: next.meaning, example: next.example, known: false };
  return { words: [...words, newWord], added: newWord };
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StudyData>(seedData);
  const [ready, setReady] = useState(false);
  const [combo, setCombo] = useState(0);

  useEffect(() => {
    let active = true;
    loadStudyData().then((loaded) => {
      if (active) {
        setData(loaded);
        setReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (ready) void saveStudyData(data);
  }, [data, ready]);

  const addWord = useCallback((input: Pick<Word, 'term' | 'meaning' | 'example'>) => {
    setData((current) => ({
      ...current,
      words: [
        ...current.words,
        { id: createId(), term: input.term.trim(), meaning: input.meaning.trim(), example: input.example.trim(), known: false },
      ],
    }));
  }, []);

  const addNextAutoWord = useCallback(() => {
    const existingTerms = new Set(data.words.map((word) => normalizeTerm(word.term)));
    const next = autoWordBank.find((word) => !existingTerms.has(normalizeTerm(word.term)));
    if (!next) return null;
    const newWord: Word = { id: createId(), term: next.term, meaning: next.meaning, example: next.example, known: false };
    setData((current) => {
      const currentTerms = new Set(current.words.map((word) => normalizeTerm(word.term)));
      if (currentTerms.has(normalizeTerm(newWord.term))) return current;
      return { ...current, words: [...current.words, newWord] };
    });
    return newWord;
  }, [data.words]);

  const hasMoreAutoWords = autoWordBank.some(
    (word) => !data.words.some((current) => normalizeTerm(current.term) === normalizeTerm(word.term)),
  );

  const deleteWord = useCallback((id: string) => {
    setData((current) => ({ ...current, words: current.words.filter((word) => word.id !== id) }));
  }, []);

  const toggleWordKnown = useCallback((id: string) => {
    const today = localDateKey();
    setData((current) => {
      const target = current.words.find((word) => word.id === id);
      if (!target) return current;
      const words = current.words.map((word) => (word.id === id ? { ...word, known: !word.known } : word));
      if (target.known) {
        return { ...current, words };
      }
      const appended = appendNextAutoWord(words);
      let progress = grantStudy(current.progress, 5, today);
      progress = { ...progress, daily: { ...progress.daily, wordsLearned: progress.daily.wordsLearned + 1 } };
      return { ...current, words: appended.words, progress };
    });
  }, []);

  const addSentence = useCallback((input: Pick<Sentence, 'english' | 'korean'>) => {
    setData((current) => ({
      ...current,
      sentences: [...current.sentences, { id: createId(), english: input.english.trim(), korean: input.korean.trim() }],
    }));
  }, []);

  const deleteSentence = useCallback((id: string) => {
    setData((current) => ({ ...current, sentences: current.sentences.filter((sentence) => sentence.id !== id) }));
  }, []);

  const recordQuizResult = useCallback((correct: boolean): QuizFeedback => {
    const today = localDateKey();
    const nextCombo = correct ? combo + 1 : 0;
    const xpGained = correct ? 10 + Math.min(nextCombo - 1, 5) * 2 : 0;
    setCombo(nextCombo);
    setData((current) => {
      let words = current.words;
      let progress = grantStudy(ensureDaily(current.progress, today), xpGained, today);
      progress = { ...progress, daily: { ...progress.daily, quizzes: progress.daily.quizzes + 1 } };
      if (correct) {
        words = appendNextAutoWord(words).words;
      }
      const bestStreak = correct ? Math.max(current.stats.bestStreak, nextCombo) : current.stats.bestStreak;
      return {
        ...current,
        words,
        progress,
        stats: { correct: current.stats.correct + (correct ? 1 : 0), total: current.stats.total + 1, bestStreak },
      };
    });
    return { correct, xpGained, combo: nextCombo };
  }, [combo]);

  const resetQuizStats = useCallback(() => {
    setCombo(0);
    setData((current) => ({ ...current, stats: { correct: 0, total: 0, bestStreak: 0 } }));
  }, []);

  const level = levelFromXp(data.progress.xp);
  const xpInLevel = data.progress.xp % 100;
  const xpToNextLevel = 100;

  const value = useMemo(
    () => ({
      data,
      ready,
      addWord,
      addNextAutoWord,
      hasMoreAutoWords,
      deleteWord,
      toggleWordKnown,
      addSentence,
      deleteSentence,
      recordQuizResult,
      resetQuizStats,
      level,
      xpInLevel,
      xpToNextLevel,
      dailyGoals: DAILY_GOALS,
    }),
    [data, ready, addWord, addNextAutoWord, hasMoreAutoWords, deleteWord, toggleWordKnown, addSentence, deleteSentence, recordQuizResult, resetQuizStats, level, xpInLevel, xpToNextLevel],
  );

  if (!ready) return null;
  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const value = useContext(StudyContext);
  if (!value) throw new Error('useStudy must be used inside StudyProvider');
  return value;
}

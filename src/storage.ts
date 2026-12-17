import AsyncStorage from '@react-native-async-storage/async-storage';
import { freshProgress, localDateKey, seedData } from './data/seed';
import type { Sentence, StudyData, Word } from './types';

const STORAGE_KEY = 'english-study-app:v1';

function isWord(value: unknown): value is Word {
  if (!value || typeof value !== 'object') return false;
  const w = value as Partial<Word>;
  return (
    typeof w.id === 'string' &&
    typeof w.term === 'string' &&
    typeof w.meaning === 'string' &&
    typeof w.example === 'string' &&
    typeof w.known === 'boolean'
  );
}

function isSentence(value: unknown): value is Sentence {
  if (!value || typeof value !== 'object') return false;
  const s = value as Partial<Sentence>;
  return typeof s.id === 'string' && typeof s.english === 'string' && typeof s.korean === 'string';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

function migrate(data: unknown): StudyData {
  if (!isRecord(data)) return seedData;
  const words = Array.isArray(data.words) && data.words.every(isWord) ? data.words : seedData.words;
  const sentences = Array.isArray(data.sentences) && data.sentences.every(isSentence) ? data.sentences : seedData.sentences;

  const statsRaw = isRecord(data.stats) ? data.stats : {};
  const stats = {
    correct: typeof statsRaw.correct === 'number' ? statsRaw.correct : 0,
    total: typeof statsRaw.total === 'number' ? statsRaw.total : 0,
    bestStreak: typeof statsRaw.bestStreak === 'number' ? statsRaw.bestStreak : 0,
  };

  const today = localDateKey();
  const progressRaw = isRecord(data.progress) ? data.progress : {};
  const dailyRaw = isRecord(progressRaw.daily) ? progressRaw.daily : {};
  const progress: StudyData['progress'] = {
    xp: typeof progressRaw.xp === 'number' ? progressRaw.xp : 0,
    streak: typeof progressRaw.streak === 'number' ? progressRaw.streak : 0,
    lastStudyDate: typeof progressRaw.lastStudyDate === 'string' ? progressRaw.lastStudyDate : null,
    daily: {
      date: typeof dailyRaw.date === 'string' ? dailyRaw.date : today,
      quizzes: typeof dailyRaw.quizzes === 'number' ? dailyRaw.quizzes : 0,
      wordsLearned: typeof dailyRaw.wordsLearned === 'number' ? dailyRaw.wordsLearned : 0,
    },
  };
  if (progress.daily.date !== today) {
    progress.daily = { date: today, quizzes: 0, wordsLearned: 0 };
  }

  return { words, sentences, stats, progress };
}

export async function loadStudyData(): Promise<StudyData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...seedData, progress: freshProgress() };
    return migrate(JSON.parse(raw));
  } catch {
    return { ...seedData, progress: freshProgress() };
  }
}

export async function saveStudyData(data: StudyData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    return;
  }
}

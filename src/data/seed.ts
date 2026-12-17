import type { StudyData } from '../types';

export function localDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function previousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return localDateKey(dt);
}

export const DAILY_GOALS = { quizzes: 10, wordsLearned: 5 } as const;

export function freshProgress(date = localDateKey()): StudyData['progress'] {
  return {
    xp: 0,
    streak: 0,
    lastStudyDate: null,
    daily: { date, quizzes: 0, wordsLearned: 0 },
  };
}

export const seedData: StudyData = {
  progress: freshProgress(),
  words: [
    { id: 'seed-word-1', term: 'appreciate', meaning: '감사하다, 진가를 알아보다', example: 'I really appreciate your help.', known: false },
    { id: 'seed-word-2', term: 'achievement', meaning: '성취, 업적', example: 'Finishing the course was a real achievement.', known: false },
    { id: 'seed-word-3', term: 'confident', meaning: '자신 있는, 확신하는', example: 'She felt confident about the interview.', known: false },
    { id: 'seed-word-4', term: 'curious', meaning: '호기심 많은', example: 'The child was curious about the stars.', known: false },
    { id: 'seed-word-5', term: 'delicate', meaning: '섬세한, 깨지기 쉬운', example: 'The vase has a delicate shape.', known: false },
    { id: 'seed-word-6', term: 'efficient', meaning: '효율적인', example: 'This is a more efficient way to study.', known: false },
    { id: 'seed-word-7', term: 'familiar', meaning: '익숙한', example: 'The topic sounded familiar to me.', known: false },
    { id: 'seed-word-8', term: 'generous', meaning: '관대한, 넉넉한', example: 'He was generous with his time.', known: false },
    { id: 'seed-word-9', term: 'hesitate', meaning: '망설이다', example: 'Do not hesitate to ask a question.', known: false },
    { id: 'seed-word-10', term: 'improve', meaning: '개선하다, 향상하다', example: 'I want to improve my pronunciation.', known: false },
    { id: 'seed-word-11', term: 'reliable', meaning: '믿을 수 있는', example: 'She is a reliable teammate.', known: false },
    { id: 'seed-word-12', term: 'sincere', meaning: '진심 어린, 성실한', example: 'He gave a sincere apology.', known: false },
  ],
  sentences: [
    { id: 'seed-sentence-1', english: 'Could you explain this one more time?', korean: '이걸 한 번 더 설명해 주실 수 있나요?' },
    { id: 'seed-sentence-2', english: 'I am looking forward to hearing from you.', korean: '연락을 기다리고 있겠습니다.' },
    { id: 'seed-sentence-3', english: 'It might take a little longer than expected.', korean: '예상보다 조금 더 오래 걸릴 수도 있어요.' },
    { id: 'seed-sentence-4', english: "Let's go over the main points first.", korean: '먼저 주요 내용을 짚어보겠습니다.' },
    { id: 'seed-sentence-5', english: 'That sounds like a good idea.', korean: '그것은 좋은 생각처럼 들립니다.' },
    { id: 'seed-sentence-6', english: 'Please feel free to ask any questions.', korean: '궁금한 점이 있으면 편하게 물어보세요.' },
  ],
  stats: { correct: 0, total: 0, bestStreak: 0 },
};

import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { StudyButton } from '../../components/StudyButton';
import { useStudy } from '../../context/StudyContext';
import { colors, styles as shared } from '../../theme';
import { useRouter } from 'expo-router';

function ProgressBar({ value, max, tint = colors.primary }: { value: number; max: number; tint?: string }) {
  const ratio = max <= 0 ? 0 : Math.min(1, value / max);
  return (
    <View style={local.barTrack}>
      <View style={[local.barFill, { width: `${ratio * 100}%`, backgroundColor: tint }]} />
    </View>
  );
}

export default function HomeScreen() {
  const { data, level, xpInLevel, xpToNextLevel, dailyGoals } = useStudy();
  const router = useRouter();

  const knownCount = data.words.filter((w) => w.known).length;
  const accuracy = data.stats.total === 0 ? 0 : Math.round((data.stats.correct / data.stats.total) * 100);
  const quizDone = data.progress.daily.quizzes;
  const wordsDone = data.progress.daily.wordsLearned;

  return (
    <Screen title="오늘의 영어" subtitle="게임처럼 매일 조금씩 성장해요.">
      <View style={[shared.card, local.hero]}>
        <View style={shared.rowBetween}>
          <View>
            <Text style={local.levelLabel}>LEVEL</Text>
            <Text style={local.levelValue}>{level}</Text>
          </View>
          <View style={local.streakBox}>
            <Text style={local.streakValue}>🔥 {data.progress.streak}</Text>
            <Text style={local.streakLabel}>연속 학습일</Text>
          </View>
        </View>
        <Text style={local.xpText}>{data.progress.xp} XP · 다음 레벨까지 {xpToNextLevel - xpInLevel} XP</Text>
        <ProgressBar value={xpInLevel} max={xpToNextLevel} />
      </View>

      <Text style={shared.sectionTitle}>오늘의 목표</Text>
      <View style={shared.card}>
        <View style={local.goalRow}>
          <View style={local.goalInfo}>
            <Text style={local.goalTitle}>퀴즈 풀기</Text>
            <Text style={local.goalMeta}>{Math.min(quizDone, dailyGoals.quizzes)} / {dailyGoals.quizzes} 문제</Text>
          </View>
          <Text style={local.goalBadge}>{quizDone >= dailyGoals.quizzes ? '완료!' : `${Math.round((Math.min(quizDone, dailyGoals.quizzes) / dailyGoals.quizzes) * 100)}%`}</Text>
        </View>
        <ProgressBar value={quizDone} max={dailyGoals.quizzes} tint={colors.success} />

        <View style={[local.goalRow, { marginTop: 16 }]}>
          <View style={local.goalInfo}>
            <Text style={local.goalTitle}>단어 암기</Text>
            <Text style={local.goalMeta}>{Math.min(wordsDone, dailyGoals.wordsLearned)} / {dailyGoals.wordsLearned} 개</Text>
          </View>
          <Text style={local.goalBadge}>{wordsDone >= dailyGoals.wordsLearned ? '완료!' : `${Math.round((Math.min(wordsDone, dailyGoals.wordsLearned) / dailyGoals.wordsLearned) * 100)}%`}</Text>
        </View>
        <ProgressBar value={wordsDone} max={dailyGoals.wordsLearned} tint={colors.primary} />
      </View>

      <Text style={shared.sectionTitle}>내 기록</Text>
      <View style={local.statGrid}>
        <View style={local.statCard}>
          <Text style={local.statValue}>{knownCount}</Text>
          <Text style={local.statLabel}>암기한 단어</Text>
        </View>
        <View style={local.statCard}>
          <Text style={local.statValue}>{accuracy}%</Text>
          <Text style={local.statLabel}>퀴즈 정답률</Text>
        </View>
        <View style={local.statCard}>
          <Text style={local.statValue}>{data.stats.bestStreak}</Text>
          <Text style={local.statLabel}>최고 콤보</Text>
        </View>
        <View style={local.statCard}>
          <Text style={local.statValue}>{data.stats.total}</Text>
          <Text style={local.statLabel}>푼 문제</Text>
        </View>
      </View>

      <View style={local.ctaRow}>
        <StudyButton title="퀴즈 시작" style={local.cta} onPress={() => router.navigate('/(tabs)/quiz')} />
        <StudyButton title="카드 복습" variant="secondary" style={local.cta} onPress={() => router.navigate('/(tabs)/flashcards')} />
      </View>
    </Screen>
  );
}

const local = StyleSheet.create({
  hero: { backgroundColor: colors.primary, borderColor: colors.primary, marginBottom: 20 },
  levelLabel: { color: '#D7E2FF', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  levelValue: { color: '#FFFFFF', fontSize: 44, fontWeight: '800', lineHeight: 48 },
  streakBox: { alignItems: 'flex-end' },
  streakValue: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  streakLabel: { color: '#D7E2FF', fontSize: 12, marginTop: 2, fontWeight: '600' },
  xpText: { color: '#E4ECFF', fontSize: 13, marginTop: 14, marginBottom: 8, fontWeight: '600' },
  barTrack: { height: 10, backgroundColor: '#E8ECF4', borderRadius: 999, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999 },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  goalInfo: { flex: 1 },
  goalTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  goalMeta: { fontSize: 13, color: colors.muted, marginTop: 2 },
  goalBadge: { fontSize: 13, fontWeight: '800', color: colors.primary },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  statCard: { width: '48%', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16 },
  statValue: { fontSize: 24, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 13, color: colors.muted, marginTop: 4, fontWeight: '600' },
  ctaRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cta: { flex: 1 },
});

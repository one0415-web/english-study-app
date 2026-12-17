import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { StudyButton } from '../../components/StudyButton';
import { useStudy, type QuizFeedback } from '../../context/StudyContext';
import { colors, styles as shared } from '../../theme';
import type { Word } from '../../types';

type Question = { answer: Word; options: Word[] };

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickAnswer(words: Word[]): Word | null {
  return words.length === 0 ? null : shuffle(words)[0];
}

function createQuestion(answer: Word, words: Word[]): Question {
  const distractors = shuffle(words.filter((word) => word.id !== answer.id)).slice(0, 3);
  return { answer, options: shuffle([answer, ...distractors]) };
}

export default function QuizScreen() {
  const { data, recordQuizResult, resetQuizStats } = useStudy();
  const [answerId, setAnswerId] = useState<string | null>(() => pickAnswer(data.words)?.id ?? null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<QuizFeedback | null>(null);

  const answer = data.words.find((word) => word.id === answerId) ?? data.words[0] ?? null;
  const question = useMemo(() => (answer ? createQuestion(answer, data.words) : null), [answer, data.words]);

  if (!question) {
    return (
      <Screen title="퀴즈" subtitle="단어 뜻을 골라 점수와 XP를 획득하세요.">
        <Text style={shared.empty}>단어장에 단어를 추가하면 퀴즈가 시작돼요.</Text>
      </Screen>
    );
  }

  const accuracy = data.stats.total === 0 ? 0 : Math.round((data.stats.correct / data.stats.total) * 100);
  const currentAnswerId = question.answer.id;

  function handleSelect(option: Word) {
    if (selectedId !== null) return;
    setSelectedId(option.id);
    setFeedback(recordQuizResult(option.id === currentAnswerId));
  }

  function handleNext() {
    setAnswerId(pickAnswer(data.words)?.id ?? null);
    setSelectedId(null);
    setFeedback(null);
  }

  return (
    <Screen title="퀴즈" subtitle="정답을 맞히면 XP를 얻고 콤보가 쌓여요.">
      <View style={shared.card}>
        <View style={shared.rowBetween}>
          <View>
            <Text style={local.label}>문제</Text>
            <Text style={local.prompt}>{question.answer.term}</Text>
          </View>
          <View style={local.badges}>
            <View style={shared.chip}>
              <Text style={shared.chipText}>정답 {data.stats.correct}/{data.stats.total}</Text>
            </View>
            {feedback && feedback.combo > 1 ? (
              <View style={[shared.chip, local.comboChip]}>
                <Text style={[shared.chipText, local.comboChipText]}>{feedback.combo} 콤보</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      {question.options.map((option) => (
        <Pressable
          accessibilityRole="button"
          key={option.id}
          onPress={() => handleSelect(option)}
          style={[
            local.option,
            selectedId !== null && option.id === question.answer.id ? local.correctOption : null,
            selectedId !== null && option.id === selectedId && option.id !== question.answer.id ? local.wrongOption : null,
          ]}
        >
          <Text style={local.optionText}>{option.meaning}</Text>
        </Pressable>
      ))}

      {selectedId !== null && feedback ? (
        <View style={[local.feedbackBox, feedback.correct ? local.feedbackCorrect : local.feedbackWrong]}>
          <Text style={feedback.correct ? local.correctText : local.wrongText}>
            {feedback.correct ? `정답! +${feedback.xpGained} XP` : `아쉬워요. 정답은 "${question.answer.meaning}"`}
          </Text>
          {feedback.correct && feedback.combo > 1 ? <Text style={local.comboHint}>연속 정답 보너스가 적용됐어요.</Text> : null}
        </View>
      ) : (
        <Text style={local.hint}>뜻을 선택하세요.</Text>
      )}

      <View style={local.spacer}>
        <StudyButton title="다음 문제" onPress={handleNext} disabled={selectedId === null} />
      </View>

      <View style={shared.card}>
        <Text style={local.label}>학습 기록</Text>
        <Text style={local.summary}>정답률 {accuracy}% · 최고 콤보 {data.stats.bestStreak}</Text>
        <Text style={local.summaryDetail}>총 {data.stats.total}문제 중 {data.stats.correct}문제 정답</Text>
        <View style={local.resetWrap}>
          <StudyButton title="기록 초기화" variant="secondary" size="compact" onPress={() => { resetQuizStats(); setFeedback(null); setSelectedId(null); }} />
        </View>
      </View>
    </Screen>
  );
}

const local = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', color: colors.primary, marginBottom: 8 },
  prompt: { fontSize: 28, fontWeight: '700', color: colors.text },
  badges: { alignItems: 'flex-end', gap: 6 },
  comboChip: { backgroundColor: '#FFF4D6' },
  comboChipText: { color: '#B54708' },
  option: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 18, marginBottom: 12 },
  optionText: { fontSize: 16, color: colors.text, fontWeight: '600' },
  correctOption: { borderColor: colors.success, backgroundColor: colors.successLight },
  wrongOption: { borderColor: colors.danger, backgroundColor: colors.dangerLight },
  feedbackBox: { borderRadius: 12, padding: 14, marginBottom: 16 },
  feedbackCorrect: { backgroundColor: colors.successLight },
  feedbackWrong: { backgroundColor: colors.dangerLight },
  correctText: { color: colors.success, fontSize: 15, fontWeight: '700' },
  wrongText: { color: colors.danger, fontSize: 15, fontWeight: '700' },
  comboHint: { color: colors.success, fontSize: 13, marginTop: 4 },
  hint: { color: colors.muted, fontSize: 14, marginBottom: 16 },
  spacer: { marginBottom: 20 },
  summary: { fontSize: 18, fontWeight: '700', color: colors.text },
  summaryDetail: { fontSize: 14, color: colors.muted, marginTop: 4 },
  resetWrap: { marginTop: 16, alignSelf: 'flex-start' },
});

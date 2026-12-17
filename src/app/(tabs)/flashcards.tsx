import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { StudyButton } from '../../components/StudyButton';
import { useStudy } from '../../context/StudyContext';
import { speakEnglish } from '../../speech';
import { colors, styles as shared } from '../../theme';

export default function FlashcardsScreen() {
  const { data, toggleWordKnown } = useStudy();
  const [index, setIndex] = useState(0);
  const [revealedId, setRevealedId] = useState<string | null>(null);

  const words = data.words;
  const safeIndex = words.length === 0 ? -1 : Math.min(index, words.length - 1);
  const card = safeIndex >= 0 ? words[safeIndex] : null;

  function goPrevious() {
    if (!card) return;
    setIndex((safeIndex - 1 + words.length) % words.length);
  }

  function goNext() {
    if (!card) return;
    setIndex((safeIndex + 1) % words.length);
  }

  if (!card) {
    return (
      <Screen title="플래시카드" subtitle="카드를 넘기며 단어와 뜻을 확인하세요.">
        <Text style={shared.empty}>단어장에 단어를 추가하면 카드가 시작돼요.</Text>
      </Screen>
    );
  }

  const knownCount = words.filter((word) => word.known).length;
  const revealed = revealedId === card.id;

  return (
    <Screen title="플래시카드" subtitle="카드를 넘기며 단어와 뜻을 확인하세요.">
      <View style={shared.rowBetween}>
        <Text style={local.progress}>{safeIndex + 1} / {words.length}</Text>
        <View style={shared.chip}>
          <Text style={shared.chipText}>암기 {knownCount}개</Text>
        </View>
      </View>

      <Pressable style={[shared.card, local.flipCard]} onPress={() => setRevealedId((current) => (current === card.id ? null : card.id))}>
        <Text style={local.cardLabel}>{revealed ? '뜻' : '영어 단어'}</Text>
        <Text style={local.cardMain}>{revealed ? card.meaning : card.term}</Text>
        {revealed && card.example ? <Text style={local.cardExample}>{card.example}</Text> : null}
        <Text style={local.hint}>{revealed ? '탭하면 단어 보기' : '탭하면 뜻 보기'}</Text>
      </Pressable>

      <View style={local.buttonRow}>
        <StudyButton title="이전" variant="secondary" size="compact" style={local.flexButton} onPress={goPrevious} />
        <StudyButton title="듣기" variant="secondary" size="compact" style={local.flexButton} onPress={() => speakEnglish(card.term)} />
        <StudyButton title="다음" size="compact" style={local.flexButton} onPress={goNext} />
      </View>

      <View style={local.knownWrap}>
        <StudyButton title={card.known ? '암기 취소' : '암기 완료 (+5 XP)'} variant={card.known ? 'secondary' : 'primary'} onPress={() => toggleWordKnown(card.id)} />
      </View>
    </Screen>
  );
}

const local = StyleSheet.create({
  progress: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 16 },
  flipCard: { minHeight: 240, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  cardLabel: { fontSize: 13, fontWeight: '700', color: colors.primary, marginBottom: 12 },
  cardMain: { fontSize: 30, fontWeight: '700', color: colors.text, textAlign: 'center' },
  cardExample: { fontSize: 15, color: colors.muted, lineHeight: 22, textAlign: 'center', marginTop: 16 },
  hint: { fontSize: 13, color: colors.muted, marginTop: 24 },
  buttonRow: { flexDirection: 'row', gap: 10 },
  flexButton: { flex: 1 },
  knownWrap: { marginTop: 12 },
});

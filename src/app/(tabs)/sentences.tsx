import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { StudyButton } from '../../components/StudyButton';
import { useStudy } from '../../context/StudyContext';
import { speakEnglish } from '../../speech';
import { colors, styles as shared } from '../../theme';

export default function SentencesScreen() {
  const { data, addSentence, deleteSentence } = useStudy();
  const [showAdd, setShowAdd] = useState(false);
  const [english, setEnglish] = useState('');
  const [korean, setKorean] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const canAdd = english.trim().length > 0 && korean.trim().length > 0;

  function handleAdd() {
    if (!canAdd) return;
    addSentence({ english, korean });
    setEnglish('');
    setKorean('');
    setShowAdd(false);
  }

  function toggleReveal(id: string) {
    setRevealedIds((current) => ({ ...current, [id]: !current[id] }));
  }

  return (
    <Screen title="문장 학습" subtitle="영어 문장을 듣고 뜻을 확인해 보세요.">
      <View style={local.buttonWrap}>
        <StudyButton title={showAdd ? '입력 닫기' : '문장 추가'} variant={showAdd ? 'secondary' : 'primary'} onPress={() => setShowAdd((current) => !current)} />
      </View>

      {showAdd ? (
        <View style={shared.card}>
          <Text style={shared.label}>영어 문장</Text>
          <TextInput style={shared.input} placeholder="예: Could you say that again?" placeholderTextColor={colors.muted} value={english} onChangeText={setEnglish} />
          <Text style={shared.label}>한국어 뜻</Text>
          <TextInput style={shared.input} placeholder="예: 다시 한 번 말해 주실 수 있나요?" placeholderTextColor={colors.muted} value={korean} onChangeText={setKorean} />
          <StudyButton title="문장 저장" onPress={handleAdd} disabled={!canAdd} />
        </View>
      ) : null}

      <Text style={shared.sectionTitle}>문장 목록</Text>

      {data.sentences.length === 0 ? (
        <Text style={shared.empty}>저장된 문장이 없어요.</Text>
      ) : (
        data.sentences.map((sentence) => {
          const revealed = Boolean(revealedIds[sentence.id]);
          return (
            <View style={shared.card} key={sentence.id}>
              <Text style={local.english}>{sentence.english}</Text>
              {revealed ? <Text style={local.korean}>{sentence.korean}</Text> : <Text style={local.hidden}>뜻이 숨겨져 있어요.</Text>}
              <View style={local.actions}>
                <Pressable style={local.action} onPress={() => speakEnglish(sentence.english)}>
                  <Text style={local.actionText}>듣기</Text>
                </Pressable>
                <Pressable style={local.action} onPress={() => toggleReveal(sentence.id)}>
                  <Text style={local.actionText}>{revealed ? '뜻 숨기기' : '뜻 보기'}</Text>
                </Pressable>
                <Pressable style={[local.action, local.deleteAction]} onPress={() => deleteSentence(sentence.id)}>
                  <Text style={local.deleteText}>삭제</Text>
                </Pressable>
              </View>
            </View>
          );
        })
      )}
    </Screen>
  );
}

const local = StyleSheet.create({
  buttonWrap: { marginBottom: 16 },
  english: { fontSize: 19, fontWeight: '700', color: colors.text, lineHeight: 26 },
  korean: { fontSize: 16, color: colors.text, lineHeight: 23, marginTop: 10 },
  hidden: { fontSize: 14, color: colors.muted, marginTop: 10 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  action: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.primaryLight },
  actionText: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  deleteAction: { backgroundColor: colors.dangerLight },
  deleteText: { color: colors.danger, fontSize: 13, fontWeight: '700' },
});

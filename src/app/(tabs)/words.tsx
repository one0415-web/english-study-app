import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { StudyButton } from '../../components/StudyButton';
import { useStudy } from '../../context/StudyContext';
import { speakEnglish } from '../../speech';
import { colors, styles as shared } from '../../theme';

export default function WordsScreen() {
  const { data, addWord, addNextAutoWord, hasMoreAutoWords, deleteWord, toggleWordKnown } = useStudy();
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [term, setTerm] = useState('');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [autoMessage, setAutoMessage] = useState('');

  const filteredWords = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return data.words;
    return data.words.filter((word) => `${word.term} ${word.meaning} ${word.example}`.toLowerCase().includes(normalized));
  }, [data.words, query]);

  const knownCount = data.words.filter((word) => word.known).length;
  const canAdd = term.trim().length > 0 && meaning.trim().length > 0;

  function handleAddAuto() {
    const added = addNextAutoWord();
    setAutoMessage(added ? `${added.term} 단어가 추가됐어요.` : '추가할 새 단어가 없어요.');
  }

  function handleAdd() {
    if (!canAdd) return;
    addWord({ term, meaning, example });
    setTerm('');
    setMeaning('');
    setExample('');
    setShowAdd(false);
  }

  return (
    <Screen title="단어장" subtitle={`${data.words.length}개 단어 · ${knownCount}개 암기 완료`}>
      <TextInput style={shared.input} placeholder="단어 또는 뜻 검색" placeholderTextColor={colors.muted} value={query} onChangeText={setQuery} />

      <View style={local.tipCard}>
        <Text style={local.tipText}>단어를 암기 완료하면 XP +5, 오늘 목표에 반영돼요.</Text>
      </View>

      <View style={local.buttonRow}>
        <StudyButton title="새 단어 자동 추가" style={local.flexButton} onPress={handleAddAuto} disabled={!hasMoreAutoWords} />
        <StudyButton title={showAdd ? '입력 닫기' : '직접 입력'} variant="secondary" style={local.flexButton} onPress={() => setShowAdd((current) => !current)} />
      </View>

      {autoMessage ? <Text style={local.autoMessage}>{autoMessage}</Text> : null}

      {showAdd ? (
        <View style={shared.card}>
          <Text style={shared.label}>영어 단어</Text>
          <TextInput style={shared.input} placeholder="예: efficient" placeholderTextColor={colors.muted} value={term} onChangeText={setTerm} />
          <Text style={shared.label}>뜻</Text>
          <TextInput style={shared.input} placeholder="예: 효율적인" placeholderTextColor={colors.muted} value={meaning} onChangeText={setMeaning} />
          <Text style={shared.label}>예문 (선택)</Text>
          <TextInput style={shared.input} placeholder="예: This is an efficient way to study." placeholderTextColor={colors.muted} value={example} onChangeText={setExample} />
          <StudyButton title="단어 저장" onPress={handleAdd} disabled={!canAdd} />
        </View>
      ) : null}

      <Text style={shared.sectionTitle}>단어 목록</Text>

      {filteredWords.length === 0 ? (
        <Text style={shared.empty}>조건에 맞는 단어가 없어요.</Text>
      ) : (
        filteredWords.map((word) => (
          <View style={shared.card} key={word.id}>
            <View style={shared.rowBetween}>
              <Text style={local.term}>{word.term}</Text>
              <View style={[shared.chip, word.known ? local.knownChip : null]}>
                <Text style={[shared.chipText, word.known ? local.knownChipText : null]}>{word.known ? '암기 완료' : '학습 중'}</Text>
              </View>
            </View>
            <Text style={local.meaning}>{word.meaning}</Text>
            {word.example ? <Text style={local.example}>{word.example}</Text> : null}
            <View style={local.actions}>
              <Pressable style={local.action} onPress={() => speakEnglish(word.term)}>
                <Text style={local.actionText}>듣기</Text>
              </Pressable>
              <Pressable style={local.action} onPress={() => toggleWordKnown(word.id)}>
                <Text style={local.actionText}>{word.known ? '암기 취소' : '암기 완료'}</Text>
              </Pressable>
              <Pressable style={[local.action, local.deleteAction]} onPress={() => deleteWord(word.id)}>
                <Text style={local.deleteText}>삭제</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}

const local = StyleSheet.create({
  buttonRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  flexButton: { flex: 1 },
  tipCard: { backgroundColor: colors.primaryLight, borderRadius: 12, padding: 12, marginBottom: 14 },
  tipText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  autoMessage: { color: colors.success, fontSize: 13, fontWeight: '600', marginBottom: 16 },
  term: { flexShrink: 1, fontSize: 20, fontWeight: '700', color: colors.text, marginRight: 12 },
  meaning: { fontSize: 16, color: colors.text, marginTop: 10 },
  example: { fontSize: 14, color: colors.muted, lineHeight: 20, marginTop: 6 },
  knownChip: { backgroundColor: colors.successLight },
  knownChipText: { color: colors.success },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  action: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.primaryLight },
  actionText: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  deleteAction: { backgroundColor: colors.dangerLight },
  deleteText: { color: colors.danger, fontSize: 13, fontWeight: '700' },
});

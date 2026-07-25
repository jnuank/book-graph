import React, { useCallback } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, IMP_BG, FONT } from '../theme/tokens';
import type { Kind, Note } from '../types';
import { norm } from '../lib/text';
import { newObservation } from '../lib/observation';
import { Label } from '../components/Label';
import { ObservationCard } from '../components/ObservationCard';

type Props = {
  note: Note;
  onChange: (next: Note) => void;
  onClose: () => void;
  onDelete: () => void;
};

const KINDS: [Kind, string][] = [
  ['book', '本'],
  ['concept', '概念'],
];

export function EditorScreen({ note, onChange, onClose, onDelete }: Props) {
  const set = useCallback((patch: Partial<Note>) => onChange({ ...note, ...patch }), [note, onChange]);

  const obs = note.obs;
  const factCount = obs.filter((o) => norm(o.what)).length;
  const impCount = obs.filter((o) => norm(o.impact)).length + (norm(note.body) ? 1 : 0);

  const handleDelete = () => {
    Alert.alert('このノートを削除しますか', note.title || '無題', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: onDelete },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={handleDelete} hitSlop={8}>
          <Text style={styles.headerDelete}>削除</Text>
        </Pressable>
        <Text style={styles.headerCount}>
          事実 {factCount} ／ 解釈 {impCount}
        </Text>
        <Pressable onPress={onClose} style={styles.doneBtn}>
          <Text style={styles.doneBtnText}>完了</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 44 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.kindRow}>
            {KINDS.map(([k, l]) => (
              <Pressable
                key={k}
                onPress={() => set({ kind: k })}
                style={[styles.kindPill, note.kind === k && styles.kindPillActive]}
              >
                <Text style={[styles.kindPillText, note.kind === k && styles.kindPillTextActive]}>
                  {l}
                </Text>
              </Pressable>
            ))}
          </View>

          <TextInput
            value={note.title}
            onChangeText={(t) => set({ title: t })}
            placeholder={note.kind === 'book' ? '書名' : '概念の名前'}
            placeholderTextColor="rgba(108,122,133,0.6)"
            style={styles.titleInput}
          />
          {note.kind === 'book' && (
            <TextInput
              value={note.author}
              onChangeText={(t) => set({ author: t })}
              placeholder="著者"
              placeholderTextColor="rgba(108,122,133,0.6)"
              style={styles.authorInput}
            />
          )}

          {note.kind === 'book' && (
            <>
              <View style={styles.sectionGap}>
                <Label>観察 — {obs.length}</Label>
              </View>
              {obs.map((o) => (
                <ObservationCard
                  key={o.id}
                  obs={o}
                  onChange={(next) =>
                    set({ obs: obs.map((x) => (x.id === o.id ? next : x)) })
                  }
                  onDelete={() => set({ obs: obs.filter((x) => x.id !== o.id) })}
                />
              ))}
              <Pressable
                onPress={() => set({ obs: [...obs, newObservation()] })}
                style={styles.addObsBtn}
              >
                <Text style={styles.addObsBtnText}>＋ 気になった箇所を足す</Text>
              </Pressable>
            </>
          )}

          <View style={styles.sectionGap}>
            <Label tone="warm">
              {note.kind === 'book' ? '→ 本全体について思ったこと' : '考えていること'}
            </Label>
          </View>
          <View style={styles.bodyBox}>
            <TextInput
              value={note.body}
              onChangeText={(t) => set({ body: t })}
              placeholder="[[こう書く]] と、そこに線が引かれる。"
              placeholderTextColor="rgba(168,122,20,0.45)"
              multiline
              textAlignVertical="top"
              style={styles.bodyInput}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.aijiro },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34,40,46,0.1)',
  },
  headerDelete: { fontSize: 11, color: C.keshizumi },
  headerCount: { fontSize: 10, letterSpacing: 1.4, color: C.keshizumi },
  doneBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: C.ai,
  },
  doneBtnText: { fontSize: 11, color: C.aijiro },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60 },
  kindRow: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  kindPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(108,122,133,0.35)',
  },
  kindPillActive: { backgroundColor: C.ai, borderColor: C.ai },
  kindPillText: { fontSize: 12, color: C.keshizumi },
  kindPillTextActive: { color: C.aijiro },
  titleInput: {
    fontFamily: FONT.mincho,
    fontSize: 26,
    lineHeight: 35,
    color: C.sumi,
    marginBottom: 2,
  },
  authorInput: { fontSize: 13, color: C.keshizumi },
  sectionGap: { marginTop: 28, marginBottom: 10 },
  addObsBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(62,143,184,0.5)',
    alignItems: 'center',
    marginBottom: 8,
  },
  addObsBtnText: { fontSize: 13, color: C.tsuyukusa },
  bodyBox: { backgroundColor: IMP_BG, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  bodyInput: {
    fontFamily: FONT.mincho,
    fontSize: 15.5,
    lineHeight: 30,
    color: C.sumi,
    minHeight: 90,
  },
});

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, FONT } from '../theme/tokens';
import type { Note } from '../types';

type Props = {
  notes: Note[];
  onOpen: (id: string) => void;
  onCreateBook: () => void;
  onCreateConcept: () => void;
};

/**
 * Placeholder for the full 星図 / 一覧 home (spec 4.1 / 4.2).
 * Phase 1 only needs enough surface to create and reopen notes end to end.
 */
export function HomeScreen({ notes, onOpen, onCreateBook, onCreateConcept }: Props) {
  const concepts = notes.filter((n) => n.kind === 'concept');
  const books = notes.filter((n) => n.kind === 'book');

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.title}>読書の星図</Text>
        <Text style={styles.counts}>
          {books.length}冊 ／ {concepts.length}の結び目
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {notes.length === 0 && (
          <Text style={styles.empty}>まだノートがありません。下から一冊目を書いてください。</Text>
        )}
        {concepts.length > 0 && (
          <>
            <Text style={styles.group}>結び目 — {concepts.length}</Text>
            {concepts.map((n) => (
              <Row key={n.id} note={n} onPress={() => onOpen(n.id)} />
            ))}
          </>
        )}
        {books.length > 0 && (
          <>
            <Text style={[styles.group, styles.groupSpaced]}>本 — {books.length}</Text>
            {books.map((n) => (
              <Row key={n.id} note={n} onPress={() => onOpen(n.id)} />
            ))}
          </>
        )}
      </ScrollView>

      <View style={styles.nav}>
        <Pressable onPress={onCreateConcept} style={styles.conceptBtn}>
          <Text style={styles.conceptBtnText}>＋ 概念</Text>
        </Pressable>
        <Pressable onPress={onCreateBook} style={styles.bookBtn}>
          <Text style={styles.bookBtnText}>＋ 本</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Row({ note, onPress }: { note: Note; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={styles.rowTop}>
        <Text style={styles.rowTitle}>{note.title || '無題'}</Text>
        <Text style={styles.rowMeta}>{note.obs.length ? `観察${note.obs.length}` : ''}</Text>
      </View>
      {!!note.author && <Text style={styles.rowAuthor}>{note.author}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.ai },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(169,190,203,0.12)',
  },
  title: { fontFamily: FONT.mincho, fontSize: 19, letterSpacing: 1, color: C.aijiro },
  counts: { fontSize: 10, color: C.keshizumi },
  list: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 28 },
  empty: { fontSize: 13, color: C.keshizumi },
  group: { fontSize: 10, letterSpacing: 1.4, color: C.keshizumi, marginBottom: 4 },
  groupSpaced: { marginTop: 32 },
  row: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(169,190,203,0.14)',
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  rowTitle: { fontFamily: FONT.mincho, fontSize: 17, color: C.aijiro, flexShrink: 1 },
  rowMeta: { fontSize: 10, color: C.keshizumi, flexShrink: 0 },
  rowAuthor: { fontSize: 11.5, color: C.keshizumi, marginTop: 3 },
  nav: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(169,190,203,0.12)',
  },
  conceptBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(224,165,38,0.5)',
  },
  conceptBtnText: { fontSize: 12.5, color: C.yamabuki },
  bookBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: C.aijiro,
  },
  bookBtnText: { fontSize: 12.5, color: C.ai },
});

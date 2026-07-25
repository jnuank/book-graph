import React, { memo, useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { C, FACT_BG, IMP_BG, FONT } from '../theme/tokens';
import { WHO_PRESETS, type Observation } from '../types';
import { Label } from './Label';

type Props = {
  obs: Observation;
  onChange: (next: Observation) => void;
  onDelete: () => void;
};

function ObservationCardImpl({ obs, onChange, onDelete }: Props) {
  const [open, setOpen] = useState(() => !obs.what && !obs.impact);

  const set = useCallback(
    (patch: Partial<Observation>) => onChange({ ...obs, ...patch }),
    [obs, onChange]
  );

  return (
    <View style={styles.card}>
      {/* ---- fact side ---- */}
      <View style={styles.factArea}>
        <View style={styles.row}>
          <Label>本に書いてあったこと</Label>
          <Pressable onPress={() => setOpen((v) => !v)} hitSlop={8}>
            <Text style={styles.toggleText}>{open ? 'たたむ' : '場面・誰が'}</Text>
          </Pressable>
        </View>

        {open && (
          <View style={styles.foldGroup}>
            <TextInput
              value={obs.situation}
              onChangeText={(t) => set({ situation: t })}
              placeholder="どの場面・どの議論で"
              placeholderTextColor="rgba(108,122,133,0.6)"
              style={styles.situationInput}
            />
            <View style={styles.whoRow}>
              <TextInput
                value={obs.who}
                onChangeText={(t) => set({ who: t })}
                placeholder="誰が"
                placeholderTextColor="rgba(108,122,133,0.6)"
                style={styles.whoInput}
              />
              {WHO_PRESETS.filter((w) => w !== obs.who).map((w) => (
                <Pressable key={w} onPress={() => set({ who: w })} style={styles.presetChip}>
                  <Text style={styles.presetChipText}>{w}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {!open && (obs.situation || obs.who) ? (
          <Text style={styles.foldedSummary}>
            {obs.situation}
            {obs.situation && obs.who ? '　/　' : ''}
            {obs.who}
          </Text>
        ) : null}

        <View
          style={[
            styles.whatRow,
            { borderStyle: obs.mode === 'quote' ? 'solid' : 'dashed' },
          ]}
        >
          <TextInput
            value={obs.what}
            onChangeText={(t) => set({ what: t })}
            placeholder={obs.mode === 'quote' ? 'そのまま書き写す' : '自分の言葉で言い直す'}
            placeholderTextColor="rgba(108,122,133,0.6)"
            multiline
            textAlignVertical="top"
            style={styles.whatInput}
          />
          <TextInput
            value={obs.page}
            onChangeText={(t) => set({ page: t })}
            placeholder="p."
            placeholderTextColor="rgba(108,122,133,0.6)"
            style={styles.pageInput}
          />
        </View>

        <View style={styles.modeRow}>
          {(
            [
              ['quote', '引用'],
              ['paraphrase', '自分の言葉'],
            ] as const
          ).map(([m, l]) => (
            <Pressable
              key={m}
              onPress={() => set({ mode: m })}
              style={[styles.modePill, obs.mode === m && styles.modePillActive]}
            >
              <Text style={[styles.modePillText, obs.mode === m && styles.modePillTextActive]}>
                {l}
              </Text>
            </Pressable>
          ))}
          {obs.mode === 'paraphrase' && (
            <Text style={styles.paraphraseNote}>要約にはもう解釈が入っている</Text>
          )}
        </View>
      </View>

      {/* ---- interpretation side ---- */}
      <View style={styles.impArea}>
        <Label tone="warm">→ 自分が思ったこと</Label>
        <TextInput
          value={obs.impact}
          onChangeText={(t) => set({ impact: t })}
          placeholder="どう受け取ったか。何を思い出したか。"
          placeholderTextColor="rgba(168,122,20,0.45)"
          multiline
          textAlignVertical="top"
          style={styles.impactInput}
        />
        <View style={styles.impFooter}>
          <Pressable onPress={onDelete} style={styles.deleteBtn}>
            <Text style={styles.deleteBtnText}>この観察を消す</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export const ObservationCard = memo(ObservationCardImpl);

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(34,40,46,0.1)',
  },
  factArea: {
    backgroundColor: FACT_BG,
    paddingHorizontal: 12,
    paddingTop: 11,
    paddingBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleText: {
    fontSize: 10,
    color: C.keshizumi,
  },
  foldGroup: {
    marginTop: 8,
    marginBottom: 10,
    gap: 8,
  },
  situationInput: {
    fontSize: 12.5,
    color: C.sumi,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34,40,46,0.12)',
    paddingBottom: 4,
  },
  whoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  whoInput: {
    fontSize: 12.5,
    color: C.sumi,
    width: 82,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34,40,46,0.12)',
    paddingBottom: 3,
  },
  presetChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(108,122,133,0.3)',
  },
  presetChipText: {
    fontSize: 10.5,
    color: C.keshizumi,
  },
  foldedSummary: {
    fontSize: 11.5,
    color: C.keshizumi,
    marginBottom: 8,
  },
  whatRow: {
    flexDirection: 'row',
    gap: 10,
    borderLeftWidth: 2,
    borderLeftColor: C.ai,
    paddingLeft: 10,
  },
  whatInput: {
    flex: 1,
    fontFamily: FONT.mincho,
    fontSize: 15,
    lineHeight: 27,
    color: C.sumi,
    minHeight: 50,
  },
  pageInput: {
    fontSize: 11,
    color: C.keshizumi,
    width: 34,
    textAlign: 'right',
    flexShrink: 0,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    flexWrap: 'wrap',
  },
  modePill: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(108,122,133,0.3)',
  },
  modePillActive: {
    backgroundColor: C.ai,
    borderColor: C.ai,
  },
  modePillText: {
    fontSize: 10.5,
    color: C.keshizumi,
  },
  modePillTextActive: {
    color: C.aijiro,
  },
  paraphraseNote: {
    fontSize: 10,
    color: C.keshizumi,
  },
  impArea: {
    backgroundColor: IMP_BG,
    paddingHorizontal: 12,
    paddingTop: 11,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(224,165,38,0.35)',
  },
  impactInput: {
    fontFamily: FONT.mincho,
    fontSize: 15,
    lineHeight: 28,
    color: C.sumi,
    minHeight: 54,
    marginTop: 8,
  },
  impFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  deleteBtn: {
    marginLeft: 'auto',
  },
  deleteBtnText: {
    fontSize: 10,
    color: 'rgba(108,122,133,0.8)',
  },
});

import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../theme';
import { Button } from './Button';

type Props = {
  notes: string;
  onChangeNotes: (text: string) => void;
  onLoadSample: () => void;
  disabled: boolean;
};

function getWordCountText(notes: string): string {
  const count = notes.trim() ? notes.trim().split(/\s+/).length : 0;
  return count === 1 ? '1 word' : `${count} words`;
}

export function NotesCard({ notes, onChangeNotes, onLoadSample, disabled }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.card, focused && styles.focused]}>
      <View style={styles.header}>
        <Text style={styles.label}>Your notes</Text>
        {notes !== '' && <Text style={styles.count}>{getWordCountText(notes)}</Text>}
      </View>
      <TextInput
        accessibilityLabel="Your notes"
        style={styles.input}
        value={notes}
        onChangeText={onChangeNotes}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        multiline
        textAlignVertical="top"
        placeholder="Type or paste meeting notes, project plans or anything you want summarized…"
        placeholderTextColor={colors.mutedText}
      />
      <View style={styles.actions}>
        <Button
          label="Load Sample"
          icon="document-text-outline"
          variant="quiet"
          onPress={onLoadSample}
          disabled={disabled}
        />
        <Button
          label="Clear"
          icon="trash-outline"
          variant="quiet"
          onPress={() => onChangeNotes('')}
          disabled={disabled || notes === ''}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.card,
    borderWidth: 2,
    borderRadius: 16,
    boxShadow: '0px 4px 16px rgba(29, 36, 51, 0.10)',
  },
  focused: { borderColor: colors.accent },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  label: { fontSize: 17, fontWeight: '700', color: colors.text },
  count: { fontSize: 14, color: colors.mutedText, fontVariant: ['tabular-nums'] },
  input: {
    height: 208,
    paddingHorizontal: 16,
    paddingVertical: 0,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
    padding: 4,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});

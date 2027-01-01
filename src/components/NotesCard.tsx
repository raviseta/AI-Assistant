import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts, radius } from '../theme';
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
        keyboardAppearance="dark"
        selectionColor={colors.brand}
      />
      <View style={styles.actions}>
        <Button
          label="Load Sample"
          icon="document-text-outline"
          variant="pill"
          onPress={onLoadSample}
          disabled={disabled}
        />
        <Button
          label="Clear"
          icon="trash-outline"
          variant="pill"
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
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.card,
    boxShadow: `inset 0px 1px 0px ${colors.glassEdge}`,
  },
  focused: { borderColor: colors.brand },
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
  label: { fontSize: 17, fontFamily: fonts.medium, color: colors.text },
  count: { fontSize: 13, fontFamily: fonts.regular, color: colors.mutedText },
  input: {
    height: 200,
    paddingHorizontal: 16,
    paddingVertical: 0,
    fontSize: 15,
    lineHeight: 24,
    fontFamily: fonts.regular,
    color: colors.text,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});

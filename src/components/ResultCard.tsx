import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

type Props = {
  title: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  items: string[];
  tone?: keyof typeof TONES;
  showBullets?: boolean;
  emptyText?: string;
};

const TONES = {
  plain: { accent: colors.accent, background: colors.card, border: colors.border },
  highlight: {
    accent: colors.highlightAccent,
    background: colors.highlight,
    border: colors.highlightBorder,
  },
  success: { accent: colors.success, background: colors.card, border: colors.border },
} as const;

const COPY_STATES = {
  idle: { label: 'Copy', icon: 'copy-outline' },
  copied: { label: 'Copied', icon: 'checkmark' },
  failed: { label: 'Copy failed', icon: 'alert-circle-outline' },
} as const;

export function ResultCard({
  title,
  icon,
  items,
  tone = 'plain',
  showBullets = false,
  emptyText,
}: Props) {
  const { accent, background, border } = TONES[tone];
  const [copyState, setCopyState] = useState<keyof typeof COPY_STATES>('idle');
  const copy = COPY_STATES[copyState];

  // Switch the "Copied" or "Copy failed" label back to "Copy" after a short moment.
  useEffect(() => {
    if (copyState === 'idle') return;
    const timer = setTimeout(() => setCopyState('idle'), 1500);
    return () => clearTimeout(timer);
  }, [copyState]);

  async function handleCopy() {
    const text = items.map((item) => (showBullets ? `• ${item}` : item)).join('\n');
    try {
      await Clipboard.setStringAsync(text);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <View style={[styles.card, { backgroundColor: background, borderColor: border }]}>
      <View style={styles.header}>
        <Ionicons accessible={false} name={icon} size={22} color={accent} />
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {items.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${copy.label}: ${title}`}
            hitSlop={12}
            onPress={handleCopy}
            style={styles.copyButton}
          >
            <Ionicons name={copy.icon} size={16} color={accent} />
            <Text style={[styles.copyLabel, { color: accent }]}>{copy.label}</Text>
          </Pressable>
        )}
      </View>

      {items.length === 0 && <Text style={styles.emptyText}>{emptyText}</Text>}

      {items.map((item, index) => (
        <View key={index} style={styles.row}>
          {showBullets && <Text style={[styles.body, styles.bullet, { color: accent }]}>•</Text>}
          <Text selectable style={[styles.body, styles.rowText]}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 18, fontWeight: '700', color: colors.text },
  copyButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  copyLabel: { fontSize: 14, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12 },
  bullet: { fontWeight: '900' },
  rowText: { flex: 1 },
  body: { fontSize: 16, lineHeight: 24, color: colors.text },
  emptyText: { fontSize: 15, color: colors.mutedText },
});

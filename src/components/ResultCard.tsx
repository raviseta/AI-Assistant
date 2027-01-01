import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

type Props = {
  title: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  items: string[];
  showBullets?: boolean;
  emptyText?: string;
};

const COPY_STATES = {
  idle: { label: 'Copy', icon: 'copy-outline' },
  copied: { label: 'Copied', icon: 'checkmark' },
  failed: { label: 'Copy failed', icon: 'alert-circle-outline' },
} as const;

export function ResultCard({ title, icon, items, showBullets = false, emptyText }: Props) {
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
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons accessible={false} name={icon} size={20} color={colors.accent} />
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
            <Ionicons name={copy.icon} size={16} color={colors.accent} />
            <Text style={styles.copyLabel}>{copy.label}</Text>
          </Pressable>
        )}
      </View>

      {items.length === 0 && <Text style={styles.emptyText}>{emptyText}</Text>}

      {items.map((item, index) => (
        <View key={index} style={styles.row}>
          {showBullets && <Text style={styles.body}>•</Text>}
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
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 17, fontWeight: '600', color: colors.text },
  copyButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  copyLabel: { fontSize: 14, fontWeight: '600', color: colors.accent },
  row: { flexDirection: 'row', gap: 8 },
  rowText: { flex: 1 },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  emptyText: { fontSize: 15, color: colors.mutedText },
});

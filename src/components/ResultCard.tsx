import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AI_RIM, colors, fonts, MAX_LABEL_SCALE, radius, withAlpha } from '../theme';
import { IconBadge } from './IconBadge';

type Props = {
  title: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  items: string[];
  color: string;
  // Draws the multicolor rim that marks content written by the AI.
  hasAiRim?: boolean;
  showBullets?: boolean;
  emptyText?: string;
};

const COPY_STATES = {
  idle: { label: 'Copy', icon: 'copy-outline' },
  copied: { label: 'Copied', icon: 'checkmark' },
  failed: { label: 'Copy failed', icon: 'alert-circle-outline' },
} as const;

export function ResultCard({
  title,
  icon,
  items,
  color,
  hasAiRim = false,
  showBullets = false,
  emptyText,
}: Props) {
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

  const tint = {
    borderWidth: 1,
    borderColor: withAlpha(color, 0.25),
    backgroundColor: withAlpha(color, 0.07),
    boxShadow: `inset 0px 1px 0px ${colors.glassEdge}`,
  };

  const card = (
    <View style={[styles.card, hasAiRim ? styles.rimmedCard : tint]}>
      <View style={styles.header}>
        <IconBadge icon={icon} color={color} />
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={MAX_LABEL_SCALE}
          style={styles.title}
        >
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
            <Ionicons name={copy.icon} size={16} color={color} />
            <Text maxFontSizeMultiplier={MAX_LABEL_SCALE} style={[styles.copyLabel, { color }]}>
              {copy.label}
            </Text>
          </Pressable>
        )}
      </View>

      {items.length === 0 && <Text style={styles.emptyText}>{emptyText}</Text>}

      {items.map((item, index) => (
        <View key={index} style={styles.row}>
          {showBullets && <Text style={[styles.body, styles.bullet, { color }]}>•</Text>}
          <Text selectable style={[styles.body, styles.rowText]}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );

  return hasAiRim ? <View style={styles.rim}>{card}</View> : card;
}

const styles = StyleSheet.create({
  rim: { padding: 1.5, borderRadius: radius.card, backgroundImage: AI_RIM },
  card: { padding: 16, gap: 12, borderRadius: radius.card },
  rimmedCard: { borderRadius: radius.card - 1.5, backgroundColor: colors.cardSolid },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, fontSize: 17, fontFamily: fonts.medium, color: colors.text },
  copyButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  copyLabel: { fontSize: 14, fontFamily: fonts.medium },
  row: { flexDirection: 'row', gap: 12 },
  rowText: { flex: 1 },
  body: { fontSize: 15, lineHeight: 24, fontFamily: fonts.regular, color: colors.secondaryText },
  bullet: { fontFamily: fonts.semibold },
  emptyText: { fontSize: 15, fontFamily: fonts.regular, color: colors.mutedText },
});

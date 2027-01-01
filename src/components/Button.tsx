import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../theme';

type Props = {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  // 'quiet' has no border or fill, for minor actions inside a card.
  variant?: 'primary' | 'secondary' | 'quiet';
  disabled?: boolean;
};

export function Button({ label, icon, onPress, variant = 'secondary', disabled = false }: Props) {
  const isPrimary = variant === 'primary';
  const contentColor = isPrimary ? colors.onAccent : colors.accent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons name={icon} size={isPrimary ? 20 : 18} color={contentColor} />
      <Text style={[styles.label, isPrimary && styles.primaryLabel, { color: contentColor }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  primary: { minHeight: 56, backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
  quiet: { paddingHorizontal: 12 },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  label: { fontSize: 15, fontWeight: '600' },
  primaryLabel: { fontSize: 17 },
});

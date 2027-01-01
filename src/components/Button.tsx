import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, MAX_LABEL_SCALE, radius, withAlpha } from '../theme';

type Props = {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  // 'pill' is a small outlined button for minor actions.
  variant: 'primary' | 'pill';
  disabled?: boolean;
};

export function Button({ label, icon, onPress, variant, disabled = false }: Props) {
  const isPrimary = variant === 'primary';
  const contentColor = isPrimary ? colors.onBrand : colors.brand;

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
        isPrimary && !disabled && styles.glow,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons name={icon} size={isPrimary ? 20 : 16} color={contentColor} />
      <Text
        maxFontSizeMultiplier={MAX_LABEL_SCALE}
        style={[isPrimary ? styles.primaryLabel : styles.pillLabel, { color: contentColor }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primary: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: radius.button,
    backgroundColor: colors.brand,
  },
  glow: { boxShadow: `0px 8px 22px ${withAlpha(colors.brand, 0.27)}` },
  pill: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: withAlpha(colors.brand, 0.45),
    backgroundColor: withAlpha(colors.brand, 0.1),
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  primaryLabel: { flexShrink: 1, fontSize: 17, fontFamily: fonts.semibold },
  pillLabel: { flexShrink: 1, fontSize: 14, fontFamily: fonts.medium },
});

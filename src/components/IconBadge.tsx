import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, withAlpha } from '../theme';

type Props = {
  icon: ComponentProps<typeof Ionicons>['name'];
  color: string;
  size?: number;
};

// A round, tinted glass badge with an icon. Decorative, so screen readers skip it.
export function IconBadge({ icon, color, size = 36 }: Props) {
  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderColor: withAlpha(color, 0.35),
          backgroundColor: withAlpha(color, 0.14),
        },
      ]}
    >
      <Ionicons accessible={false} name={icon} size={size / 2} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
  },
});

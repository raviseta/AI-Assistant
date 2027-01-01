import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, withAlpha } from '../theme';

export type Message = { text: string; kind: 'info' | 'error' };

export function MessageBanner({ text, kind }: Message) {
  const color = kind === 'error' ? colors.error : colors.info;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        { borderColor: withAlpha(color, 0.35), backgroundColor: withAlpha(color, 0.12) },
      ]}
    >
      <Ionicons
        accessible={false}
        name={kind === 'error' ? 'alert-circle' : 'information-circle'}
        size={22}
        color={color}
      />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderRadius: radius.banner,
  },
  text: { flex: 1, fontSize: 15, lineHeight: 22, fontFamily: fonts.regular, color: colors.text },
});

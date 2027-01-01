import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

export type Message = { text: string; kind: 'info' | 'error' };

export function MessageBanner({ text, kind }: Message) {
  const isError = kind === 'error';

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.banner, isError ? styles.error : styles.info]}
    >
      <Ionicons
        accessible={false}
        name={isError ? 'alert-circle' : 'information-circle'}
        size={22}
        color={isError ? colors.error : colors.accent}
      />
      <Text style={[styles.text, { color: isError ? colors.error : colors.text }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: 12 },
  error: { backgroundColor: colors.errorBackground },
  info: { backgroundColor: colors.infoBackground },
  text: { flex: 1, fontSize: 15, lineHeight: 22 },
});

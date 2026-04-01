import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
  noPad?: boolean;
};

export default function GlassCard({ children, style, noPad }: Props) {
  return (
    <View style={[styles.card, noPad && styles.noPad, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.glass,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    padding: 16,
  },
  noPad: {
    padding: 0,
  },
});

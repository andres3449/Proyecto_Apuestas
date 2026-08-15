// Inspiración: tarjetas de Revolut / N26 y widgets de iOS (glassmorphism).
// BlurView + borde translúcido sutil sobre un fondo con color, da sensación de profundidad.
import React, { PropsWithChildren } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors, radii, spacing } from '../tokens';

type Props = PropsWithChildren<{
  intensity?: number;
  style?: ViewStyle;
}>;

export function GlassCard({ children, intensity = 40, style }: Props) {
  return (
    <View style={[styles.wrapper, style]}>
      <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={styles.overlay} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.glassOverlay,
  },
  content: {
    padding: spacing.lg,
  },
});

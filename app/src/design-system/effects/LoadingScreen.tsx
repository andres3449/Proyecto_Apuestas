// Inspiración: splash/loading con marca de Duolingo y Robinhood — en vez de un
// spinner genérico, fondo con gradiente de marca + ícono pulsante + puntos animados.
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors, spacing, typography } from '../tokens';

type Props = {
  label?: string;
  icon?: string;
};

function Dot({ delay }: { delay: number }) {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withRepeat(
      withDelay(
        delay,
        withSequence(
          withTiming(-6, { duration: 280, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 280, easing: Easing.in(Easing.quad) })
        )
      ),
      -1,
      false
    );
  }, [delay]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  return <Animated.View style={[styles.dot, style]} />;
}

export function LoadingScreen({ label = 'Buscando las mejores cuotas…', icon = '⚽' }: Props) {
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: 650, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 650, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    rotate.value = withRepeat(withTiming(360, { duration: 5000, easing: Easing.linear }), -1, false);
  }, []);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate.value}deg` }],
  }));

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={colors.gradientHero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.overlay} />
      <View style={styles.content}>
        <Animated.View style={[styles.ring, ringStyle]} />
        <Animated.Text style={[styles.icon, iconStyle]}>{icon}</Animated.Text>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.dotsRow}>
          <Dot delay={0} />
          <Dot delay={120} />
          <Dot delay={240} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(11,14,17,0.72)' },
  content: { alignItems: 'center' },
  ring: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: colors.glassBorder,
    borderTopColor: colors.primary,
  },
  icon: { fontSize: 44, marginBottom: spacing.lg },
  label: { ...typography.body, color: colors.textPrimary, marginBottom: spacing.md },
  dotsRow: { flexDirection: 'row', gap: spacing.xs },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.primary },
});

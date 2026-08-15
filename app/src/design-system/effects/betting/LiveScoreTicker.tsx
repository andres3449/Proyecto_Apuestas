// Inspiración: marcador en vivo con pulso "LIVE" de ESPN / apps de apuestas deportivas.
// Un punto rojo pulsante indica partido en curso; el marcador hace un bump al cambiar.
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, fonts, radii, spacing, typography } from '../../tokens';

type Props = {
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  minute: string;
};

function useBump(value: number) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withSequence(withTiming(1.3, { duration: 120 }), withTiming(1, { duration: 200 }));
  }, [value]);
  return useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
}

export function LiveScoreTicker({ home, away, homeScore, awayScore, minute }: Props) {
  const dotOpacity = useSharedValue(1);
  const homeStyle = useBump(homeScore);
  const awayStyle = useBump(awayScore);

  useEffect(() => {
    dotOpacity.value = withRepeat(withSequence(withTiming(0.2, { duration: 500 }), withTiming(1, { duration: 500 })), -1, false);
  }, []);

  const dotStyle = useAnimatedStyle(() => ({ opacity: dotOpacity.value }));

  return (
    <View style={styles.container}>
      <View style={styles.liveRow}>
        <Animated.View style={[styles.dot, dotStyle]} />
        <Text style={styles.liveLabel}>EN VIVO · {minute}'</Text>
      </View>
      <View style={styles.scoreRow}>
        <Text style={styles.team}>{home}</Text>
        <Animated.Text style={[styles.score, homeStyle]}>{homeScore}</Animated.Text>
        <Text style={styles.dash}>-</Text>
        <Animated.Text style={[styles.score, awayStyle]}>{awayScore}</Animated.Text>
        <Text style={styles.team}>{away}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.lg,
    alignItems: 'center',
  },
  liveRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger, marginRight: spacing.xs },
  liveLabel: { ...typography.caption, color: colors.danger, fontFamily: fonts.bold },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  team: { ...typography.body, color: colors.textSecondary },
  score: { ...typography.title, color: colors.textPrimary },
  dash: { ...typography.body, color: colors.textMuted },
});

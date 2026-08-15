// Inspiración: botones de cuotas (odds) en vivo de Bet365 / DraftKings / FanDuel.
// Cuando la cuota cambia, el botón hace un "flash" de color (verde si sube, rojo si baja) y un bump de escala.
// Al tocar (para seleccionar), también se hunde levemente como cualquier botón táctil.
import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors, fonts, radii, spacing, typography } from '../../tokens';
import { noWebOutline } from '../../webStyles';

type Props = {
  label: string;
  odds: number;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
};

export function AnimatedOddsButton({ label, odds, selected, onPress, style }: Props) {
  const scale = useSharedValue(1);
  const flash = useSharedValue(0); // 0 = neutro, 1 = subida, -1 = bajada
  const prevOdds = useRef(odds);

  useEffect(() => {
    if (prevOdds.current !== odds) {
      const direction = odds > prevOdds.current ? 1 : -1;
      flash.value = direction;
      scale.value = withSequence(withTiming(1.08, { duration: 120 }), withTiming(1, { duration: 160 }));
      flash.value = withSequence(withTiming(direction, { duration: 80 }), withTiming(0, { duration: 500 }));
      Haptics.selectionAsync();
      prevOdds.current = odds;
    }
  }, [odds]);

  const animatedStyle = useAnimatedStyle(() => {
    const backgroundColor =
      flash.value > 0
        ? colors.primary
        : flash.value < 0
        ? colors.danger
        : selected
        ? colors.primary
        : colors.surfaceAlt;
    return {
      transform: [{ scale: scale.value }],
      backgroundColor,
    };
  });

  return (
    <Pressable
      onPress={onPress}
      style={[style, noWebOutline]}
      onPressIn={() => {
        scale.value = withTiming(0.94, { duration: 90 });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, { duration: 150 });
      }}
    >
      <Animated.View style={[styles.button, animatedStyle]}>
        <Text style={[styles.market, selected && styles.textOnPrimary]} numberOfLines={1} ellipsizeMode="tail">
          {label}
        </Text>
        <Text style={[styles.odds, selected && styles.textOnPrimary]}>{odds.toFixed(2)}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 84,
    minHeight: 64,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  market: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.textSecondary,
  },
  odds: {
    ...typography.mono,
    fontSize: 19,
    color: colors.textPrimary,
    marginTop: 4,
  },
  textOnPrimary: {
    color: colors.background,
  },
});

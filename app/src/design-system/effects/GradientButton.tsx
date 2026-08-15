// Inspiración: CTA principal de Robinhood / Cash App / Revolut.
// Escala hacia abajo al presionar + gradiente + haptic tick, sensación "premium".
import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, radii, spacing, typography } from '../tokens';
import { noWebOutline } from '../webStyles';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'accent' | 'danger';
  disabled?: boolean;
  style?: ViewStyle;
};

const GRADIENTS = {
  primary: colors.gradientPrimary,
  accent: colors.gradientAccent,
  danger: colors.gradientDanger,
};

export function GradientButton({ label, onPress, variant = 'primary', disabled, style }: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.96, { duration: 90 });
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: 150 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress?.();
  };

  return (
    <Animated.View style={[animatedStyle, style]}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[{ opacity: disabled ? 0.5 : 1 }, noWebOutline]}
      >
        <LinearGradient
          colors={GRADIENTS[variant]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.button}
        >
          <Text style={styles.label}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.subtitle,
    fontSize: 17,
    color: colors.background,
  },
});

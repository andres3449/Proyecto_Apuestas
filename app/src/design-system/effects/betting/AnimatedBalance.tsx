// Inspiración: saldo/portfolio que "cuenta" hacia el nuevo valor en Robinhood / Cash App
// en vez de saltar instantáneamente. Usa un TextInput animado (truco estándar de Reanimated
// para animar texto, ya que <Text> no expone una prop nativa animable).
import React, { useEffect } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors, typography } from '../../tokens';

Animated.addWhitelistedNativeProps({ text: true });
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

type Props = {
  value: number;
  currency?: string;
  duration?: number;
};

export function AnimatedBalance({ value, currency = '$', duration = 600 }: Props) {
  const animatedValue = useSharedValue(value);

  useEffect(() => {
    animatedValue.value = withTiming(value, { duration, easing: Easing.out(Easing.cubic) });
  }, [value]);

  const animatedProps = useAnimatedProps(() => {
    return {
      text: `${currency}${animatedValue.value.toFixed(2)}`,
    } as any;
  });

  return (
    <AnimatedTextInput
      style={styles.text}
      editable={false}
      underlineColorAndroid="transparent"
      animatedProps={animatedProps}
      defaultValue={`${currency}${value.toFixed(2)}`}
    />
  );
}

const styles = StyleSheet.create({
  text: {
    ...typography.display,
    color: colors.textPrimary,
    padding: 0,
  },
});

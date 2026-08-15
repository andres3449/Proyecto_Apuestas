// Inspiración: feedback táctil de tarjetas en Instagram / Airbnb — cualquier
// elemento tocable se "hunde" levemente al presionar en vez de solo cambiar opacidad.
import React, { PropsWithChildren } from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { noWebOutline } from '../webStyles';

type Props = PropsWithChildren<{
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
}>;

export function PressableScale({ children, onPress, style, scaleTo = 0.97 }: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      style={noWebOutline}
      onPressIn={() => {
        scale.value = withTiming(scaleTo, { duration: 90 });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, { duration: 150 });
      }}
    >
      <Animated.View style={[style, noWebOutline, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

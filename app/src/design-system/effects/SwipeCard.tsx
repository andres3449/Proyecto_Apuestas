// Inspiración: tarjetas swipeables de Tinder / recordatorios de Duolingo.
// Arrastrás horizontalmente, la tarjeta rota levemente y sale volando al soltar pasado el umbral.
import React from 'react';
import { Dimensions, StyleSheet, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  Extrapolation,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');
const SWIPE_THRESHOLD = width * 0.28;

type Props = {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  style?: ViewStyle;
};

export function SwipeCard({ children, onSwipeLeft, onSwipeRight, style }: Props) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const pan = Gesture.Pan()
    .onChange((event) => {
      translateX.value += event.changeX;
      translateY.value += event.changeY;
    })
    .onEnd(() => {
      const goingRight = translateX.value > SWIPE_THRESHOLD;
      const goingLeft = translateX.value < -SWIPE_THRESHOLD;

      if (goingRight || goingLeft) {
        runOnJS(triggerHaptic)();
        translateX.value = withTiming(goingRight ? width * 1.5 : -width * 1.5, { duration: 250 }, () => {
          if (goingRight && onSwipeRight) runOnJS(onSwipeRight)();
          if (goingLeft && onSwipeLeft) runOnJS(onSwipeLeft)();
        });
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-width, 0, width],
      [-15, 0, 15],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, cardStyle, style]}>{children}</Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: width - 40,
  },
});

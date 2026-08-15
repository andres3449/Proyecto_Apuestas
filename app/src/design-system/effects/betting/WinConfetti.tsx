// Inspiración: celebración de racha/logro de Duolingo y confetti de "primera operación" de Robinhood.
// Se dispara imperativamente vía ref (confettiRef.current?.burst()) al ganar una apuesta.
import React, { forwardRef, useImperativeHandle } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { colors } from '../../tokens';

export type WinConfettiHandle = {
  burst: () => void;
};

const PARTICLE_COLORS = [colors.primary, colors.accent, colors.info, '#FFFFFF'];
const PARTICLE_COUNT = 24;

function Particle({ trigger, index, originX }: { trigger: number; index: number; originX: number }) {
  const { height } = useWindowDimensions();
  const progress = useSharedValue(0);

  React.useEffect(() => {
    if (trigger === 0) return;
    progress.value = 0;
    progress.value = withDelay(
      (index % 6) * 25,
      withTiming(1, { duration: 900 + (index % 5) * 120, easing: Easing.out(Easing.quad) })
    );
  }, [trigger]);

  const angle = (index / PARTICLE_COUNT) * Math.PI * 2;
  const distance = 90 + (index % 4) * 30;
  const targetX = Math.cos(angle) * distance;
  const targetY = Math.sin(angle) * distance - height * 0.15;

  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: progress.value * targetX },
      { translateY: progress.value * targetY + progress.value * progress.value * 160 },
      { rotate: `${progress.value * 360 * (index % 2 === 0 ? 1 : -1)}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        { left: originX, backgroundColor: PARTICLE_COLORS[index % PARTICLE_COLORS.length] },
        style,
      ]}
    />
  );
}

export const WinConfetti = forwardRef<WinConfettiHandle, {}>((_, ref) => {
  const { width, height } = useWindowDimensions();
  const trigger = useSharedValue(0);
  const [triggerJs, setTriggerJs] = React.useState(0);

  useImperativeHandle(ref, () => ({
    burst: () => setTriggerJs((t) => t + 1),
  }));

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 999 }]}>
      <View style={{ position: 'absolute', top: height * 0.35, left: 0 }}>
        {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
          <Particle key={i} trigger={triggerJs} index={i} originX={width / 2} />
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 2,
  },
});

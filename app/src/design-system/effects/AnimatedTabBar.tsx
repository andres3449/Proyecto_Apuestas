// Inspiración: tab bar con "píldora" deslizante de Duolingo / apps fintech modernas.
// El indicador se desliza con spring hacia la pestaña activa en vez de aparecer/desaparecer.
import React, { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, fonts, radii, spacing, typography } from '../tokens';
import { noWebOutline } from '../webStyles';

type Props = {
  tabs: string[];
  activeIndex: number;
  onChange: (index: number) => void;
};

export function AnimatedTabBar({ tabs, activeIndex, onChange }: Props) {
  const [tabWidth, setTabWidth] = useState(0);
  const translateX = useSharedValue(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width / tabs.length;
    setTabWidth(width);
  };

  const handlePress = (index: number) => {
    translateX.value = withSpring(index * tabWidth, { damping: 16, stiffness: 180 });
    onChange(index);
  };

  React.useEffect(() => {
    if (tabWidth) {
      translateX.value = withSpring(activeIndex * tabWidth, { damping: 16, stiffness: 180 });
    }
  }, [tabWidth, activeIndex]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    width: tabWidth,
  }));

  return (
    <View style={styles.container} onLayout={handleLayout}>
      {tabWidth > 0 && <Animated.View style={[styles.indicator, indicatorStyle]} />}
      {tabs.map((tab, index) => (
        <Pressable key={tab} style={[styles.tab, noWebOutline]} onPress={() => handlePress(index)}>
          <Text style={[styles.label, activeIndex === index && styles.labelActive]}>{tab}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    padding: spacing.xs,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: spacing.xs,
    bottom: spacing.xs,
    left: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.background,
    fontFamily: fonts.bold,
  },
});

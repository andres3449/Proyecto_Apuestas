// Inspiración: pantallas de detalle de Airbnb / Spotify (imagen de cabecera con parallax).
// La imagen se estira al hacer overscroll hacia abajo y se desvanece/encoge al hacer scroll hacia arriba.
import React, { PropsWithChildren } from 'react';
import { Dimensions, Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  Extrapolation,
} from 'react-native-reanimated';
import { colors } from '../tokens';

const { width } = Dimensions.get('window');
const HEADER_HEIGHT = 260;

type Props = PropsWithChildren<{
  image: ImageSourcePropType;
}>;

export function ParallaxHeader({ image, children }: Props) {
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const imageStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollY.value,
      [-HEADER_HEIGHT, 0],
      [2, 1],
      Extrapolation.CLAMP
    );
    const translateY = interpolate(
      scrollY.value,
      [0, HEADER_HEIGHT],
      [0, -HEADER_HEIGHT / 2],
      Extrapolation.CLAMP
    );
    return { transform: [{ scale }, { translateY }] };
  });

  return (
    <Animated.ScrollView
      onScroll={scrollHandler}
      scrollEventThrottle={16}
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={styles.headerClip}>
        <Animated.Image source={image} style={[styles.image, imageStyle]} resizeMode="cover" />
      </View>
      <View style={styles.body}>{children}</View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerClip: { width, height: HEADER_HEIGHT, overflow: 'hidden' },
  image: { width, height: HEADER_HEIGHT },
  body: { padding: 20 },
});

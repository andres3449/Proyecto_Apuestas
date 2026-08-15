import { Platform, ViewStyle } from 'react-native';

// react-native-web pone el contorno de foco azul por default del navegador
// en cualquier Pressable — se ve roto/feo sobre el diseño oscuro. Solo aplica
// en web (nativo no tiene este problema ni esta prop).
export const noWebOutline: ViewStyle =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as ViewStyle) : {};

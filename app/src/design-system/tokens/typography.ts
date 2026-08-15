import { TextStyle } from 'react-native';

// Poppins (Google Fonts, vía @expo-google-fonts/poppins) en vez de la
// tipografía del sistema — le da identidad propia a toda la app. Son
// archivos estáticos por peso: para "más negrita" hay que cambiar de
// fontFamily, no alcanza con fontWeight (por eso no se usa fontWeight
// en ningún lado de la app, ver [[design-system-folder]] / memoria del proyecto).
export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  extrabold: 'Poppins_800ExtraBold',
  black: 'Poppins_900Black',
};

export const typography: Record<string, TextStyle> = {
  display: { fontFamily: fonts.black, fontSize: 34, letterSpacing: -0.5 },
  title: { fontFamily: fonts.extrabold, fontSize: 22 },
  subtitle: { fontFamily: fonts.bold, fontSize: 17 },
  body: { fontFamily: fonts.medium, fontSize: 15 },
  caption: { fontFamily: fonts.semibold, fontSize: 13 },
  mono: { fontFamily: fonts.bold, fontSize: 15, fontVariant: ['tabular-nums'] },
};

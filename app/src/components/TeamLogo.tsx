// Escudo real del equipo (vía nuestro backend -> TheSportsDB) con fallback
// automático a InitialsAvatar mientras carga, si no se encuentra el equipo,
// o si la imagen falla al cargar. No es un efecto puro del design-system
// porque depende de datos/red — vive en components/, no en design-system/.
import React, { useState } from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';
import { InitialsAvatar } from '../design-system/effects';
import { colors } from '../design-system/tokens';
import { useTeamLogo } from '../api/queries';

type Props = {
  name: string;
  size?: number;
  style?: ViewStyle;
};

export function TeamLogo({ name, size = 36, style }: Props) {
  const logoQuery = useTeamLogo(name);
  const [imageFailed, setImageFailed] = useState(false);

  const logoUrl = logoQuery.data?.logoUrl;
  const showFallback = !logoUrl || imageFailed;

  if (showFallback) {
    return <InitialsAvatar name={name} size={size} palette={colors.avatarPalette} style={style} />;
  }

  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size / 2 }, style]}>
      <Image
        source={{ uri: logoUrl }}
        style={{ width: size * 0.72, height: size * 0.72 }}
        resizeMode="contain"
        onError={() => setImageFailed(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

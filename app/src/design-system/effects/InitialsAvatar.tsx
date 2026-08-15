// Inspiración: avatares de iniciales de Slack / Gmail / Discord cuando no hay
// foto/logo real — color determinístico por nombre en vez de un ícono genérico.
// Se usa para equipos y casas de apuestas, que no tienen escudo/logo disponible.
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { fonts } from '../tokens';

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

function initialsFor(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

type Props = {
  name: string;
  size?: number;
  palette: readonly string[];
  style?: ViewStyle;
};

export function InitialsAvatar({ name, size = 36, palette, style }: Props) {
  const color = palette[hashString(name) % palette.length];
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.36 }]} numberOfLines={1}>
        {initialsFor(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#0B0E11', fontFamily: fonts.extrabold },
});

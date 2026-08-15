import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { colors, elevation, fonts, radii, spacing, typography } from '../src/design-system/tokens';
import { GradientButton, LoadingScreen, PressableScale, SkeletonLoader } from '../src/design-system/effects';
import { noWebOutline } from '../src/design-system/webStyles';
import { useMatches, useSports } from '../src/api/queries';
import { MatchSummary } from '../src/api/types';
import { TeamLogo } from '../src/components/TeamLogo';

const LEAGUE_FLAGS: Record<string, string> = {
  soccer_epl: '🏴',
  soccer_spain_la_liga: '🇪🇸',
  soccer_italy_serie_a: '🇮🇹',
  soccer_germany_bundesliga: '🇩🇪',
  soccer_france_ligue_one: '🇫🇷',
};

function formatKickoff(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

function relativeDayLabel(iso: string): string | null {
  const date = new Date(iso);
  const now = new Date();
  if (isSameDay(date, now)) return 'HOY';
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (isSameDay(date, tomorrow)) return 'MAÑANA';
  return null;
}

function LeagueChip({ leagueKey, title, active, onPress }: { leagueKey: string; title: string; active: boolean; onPress: () => void }) {
  const flag = LEAGUE_FLAGS[leagueKey] ?? '⚽';
  const pop = useSharedValue(1);

  useEffect(() => {
    if (active) {
      pop.value = withSequence(withTiming(1.08, { duration: 140 }), withTiming(1, { duration: 160 }));
    }
  }, [active]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  if (active) {
    return (
      <Animated.View style={popStyle}>
        <PressableScale onPress={onPress} scaleTo={0.95}>
          <LinearGradient
            colors={colors.gradientPrimary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.chip, styles.chipActive, elevation.sm]}
          >
            <Text style={styles.chipFlag}>{flag}</Text>
            <Text style={[styles.chipLabel, styles.chipLabelActive]}>{title}</Text>
          </LinearGradient>
        </PressableScale>
      </Animated.View>
    );
  }
  return (
    <PressableScale onPress={onPress} style={styles.chip} scaleTo={0.95}>
      <Text style={styles.chipFlag}>{flag}</Text>
      <Text style={styles.chipLabel}>{title}</Text>
    </PressableScale>
  );
}

function FavoriteButton({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSequence(withTiming(1.4, { duration: 120 }), withTiming(1, { duration: 180 }));
  }, [active]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      hitSlop={12}
      style={[styles.favoriteButton, noWebOutline]}
      onPress={(event) => {
        event.stopPropagation();
        Haptics.selectionAsync();
        onToggle();
      }}
    >
      <Animated.Text style={[styles.favoriteIcon, active && styles.favoriteIconActive, style]}>
        {active ? '★' : '☆'}
      </Animated.Text>
    </Pressable>
  );
}

function MatchRow({
  match,
  index,
  isFavorite,
  onPress,
  onToggleFavorite,
}: {
  match: MatchSummary;
  index: number;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
}) {
  const dayLabel = relativeDayLabel(match.commenceTime);
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 45).springify().damping(18)}>
      <PressableScale onPress={onPress} style={[styles.matchRow, elevation.md]} scaleTo={0.98}>
        <LinearGradient
          colors={[colors.surfaceAlt, colors.surface]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Text style={styles.watermark}>⚽</Text>
        <View style={styles.matchAccent} />

        <View style={styles.cardBody}>
          <View style={styles.cardTopRow}>
            {dayLabel ? (
              <View style={styles.dayBadge}>
                <Text style={styles.dayBadgeText}>{dayLabel}</Text>
              </View>
            ) : (
              <View style={styles.kickoffDot} />
            )}
            <Text style={styles.kickoff}>{formatKickoff(match.commenceTime)}</Text>
            <View style={{ flex: 1 }} />
            <FavoriteButton active={isFavorite} onToggle={onToggleFavorite} />
          </View>

          <View style={styles.teamRow}>
            <TeamLogo name={match.homeTeam} size={44} style={elevation.sm} />
            <Text style={styles.teamNameRow} numberOfLines={1}>{match.homeTeam}</Text>
          </View>

          <View style={styles.vsDividerRow}>
            <View style={styles.vsLine} />
            <View style={styles.vsPill}>
              <Text style={styles.vsPillText}>VS</Text>
            </View>
            <View style={styles.vsLine} />
          </View>

          <View style={styles.teamRow}>
            <TeamLogo name={match.awayTeam} size={44} style={elevation.sm} />
            <Text style={styles.teamNameRow} numberOfLines={1}>{match.awayTeam}</Text>
          </View>
        </View>

        <View style={styles.chevronWrap}>
          <Text style={styles.chevron}>›</Text>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

export default function MatchesScreen() {
  const router = useRouter();
  const sportsQuery = useSports();
  const [selectedLeague, setSelectedLeague] = useState<string | undefined>(undefined);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const toggleFavorite = (matchId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(matchId)) next.delete(matchId);
      else next.add(matchId);
      return next;
    });
  };

  useEffect(() => {
    if (!selectedLeague && sportsQuery.data && sportsQuery.data.length > 0) {
      setSelectedLeague(sportsQuery.data[0].key);
    }
  }, [sportsQuery.data, selectedLeague]);

  const matchesQuery = useMatches(selectedLeague);

  if (sportsQuery.isLoading) {
    return <LoadingScreen label="Cargando ligas…" icon="🏆" />;
  }

  if (sportsQuery.isError) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>{sportsQuery.error.message}</Text>
        <GradientButton label="Reintentar" onPress={() => sportsQuery.refetch()} style={{ marginTop: spacing.lg }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={colors.gradientHero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.heroStrip}
      />
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={sportsQuery.data ?? []}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.chipRow}
        style={styles.chipList}
        renderItem={({ item }) => (
          <LeagueChip
            leagueKey={item.key}
            title={item.title}
            active={item.key === selectedLeague}
            onPress={() => setSelectedLeague(item.key)}
          />
        )}
      />

      {matchesQuery.isLoading && (
        <View style={styles.listContent}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.skeletonRow}>
              <SkeletonLoader width="60%" height={16} style={{ marginBottom: spacing.sm }} />
              <SkeletonLoader width="35%" height={13} />
            </View>
          ))}
        </View>
      )}

      {matchesQuery.isError && (
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>{matchesQuery.error.message}</Text>
          <GradientButton label="Reintentar" onPress={() => matchesQuery.refetch()} style={{ marginTop: spacing.lg }} />
        </View>
      )}

      {matchesQuery.isSuccess && matchesQuery.data.length === 0 && (
        <View style={styles.centerContent}>
          <Text style={styles.emptyText}>No hay partidos próximos en esta liga.</Text>
        </View>
      )}

      {matchesQuery.isSuccess && matchesQuery.data.length > 0 && (
        <FlatList
          data={matchesQuery.data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshing={matchesQuery.isRefetching}
          onRefresh={() => matchesQuery.refetch()}
          renderItem={({ item, index }) => (
            <MatchRow
              match={item}
              index={index}
              isFavorite={favorites.has(item.id)}
              onPress={() => router.push(`/match/${item.id}`)}
              onToggleFavorite={() => toggleFavorite(item.id)}
            />
          )}
          ListFooterComponent={
            <Link href="/design-system" style={styles.devLink}>
              Design System (referencia dev)
            </Link>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  heroStrip: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  chipList: { flexGrow: 0, flexShrink: 0, borderBottomWidth: 1, borderBottomColor: colors.border },
  chipRow: { paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    gap: 8,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
  },
  chipActive: { backgroundColor: colors.primary },
  chipFlag: { fontSize: 17 },
  chipLabel: { ...typography.body, fontFamily: fonts.semibold, color: colors.textSecondary },
  chipLabelActive: { color: colors.background, fontFamily: fonts.extrabold },
  listContent: { padding: spacing.lg, gap: spacing.md },
  skeletonRow: { marginBottom: spacing.lg },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: radii.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  watermark: {
    position: 'absolute',
    fontSize: 130,
    right: -24,
    top: -30,
    opacity: 0.06,
    transform: [{ rotate: '-15deg' }],
  },
  matchAccent: { width: 5, backgroundColor: colors.primary },
  cardBody: { flex: 1, padding: spacing.lg },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.md },
  teamRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  teamNameRow: {
    ...typography.subtitle,
    fontSize: 18,
    color: colors.textPrimary,
    flex: 1,
  },
  vsDividerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.sm },
  vsLine: { flex: 1, height: 1, backgroundColor: colors.border },
  vsPill: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  vsPillText: { ...typography.caption, fontSize: 11, fontFamily: fonts.extrabold, color: colors.textMuted },
  dayBadge: {
    backgroundColor: colors.accent,
    borderRadius: radii.sm,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  dayBadgeText: { ...typography.caption, color: colors.background, fontSize: 10, fontFamily: fonts.extrabold },
  kickoffDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: colors.accent },
  kickoff: { ...typography.caption, color: colors.textSecondary },
  favoriteButton: { padding: 2 },
  favoriteIcon: { fontSize: 22, color: colors.textMuted },
  favoriteIconActive: { color: colors.accent },
  chevronWrap: { justifyContent: 'center', paddingRight: spacing.md },
  chevron: { ...typography.title, fontSize: 24, color: colors.textMuted },
  centerContent: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  errorText: { ...typography.body, color: colors.danger, textAlign: 'center' },
  emptyText: { ...typography.body, color: colors.textSecondary },
  devLink: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.lg },
});

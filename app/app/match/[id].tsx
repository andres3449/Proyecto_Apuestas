import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { colors, elevation, fonts, radii, spacing, typography } from '../../src/design-system/tokens';
import { AnimatedOddsButton, GradientButton, InitialsAvatar, LoadingScreen } from '../../src/design-system/effects';
import { useMatchOdds } from '../../src/api/queries';
import { MatchOdds } from '../../src/api/types';
import { TeamLogo } from '../../src/components/TeamLogo';

type OutcomeKey = 'home' | 'draw' | 'away';

interface BookmakerPrice {
  bookmakerKey: string;
  bookmakerTitle: string;
  price: number;
}

const LEAGUE_FLAGS: Record<string, string> = {
  soccer_epl: '🏴',
  soccer_spain_la_liga: '🇪🇸',
  soccer_italy_serie_a: '🇮🇹',
  soccer_germany_bundesliga: '🇩🇪',
  soccer_france_ligue_one: '🇫🇷',
};

function outcomeName(data: MatchOdds, key: OutcomeKey): string {
  if (key === 'home') return data.homeTeam;
  if (key === 'away') return data.awayTeam;
  return 'Draw';
}

function pricesForOutcome(data: MatchOdds, key: OutcomeKey): BookmakerPrice[] {
  const name = outcomeName(data, key);
  return data.bookmakers
    .map((bookmaker) => {
      const outcome = bookmaker.outcomes.find((o) => o.name === name);
      return outcome ? { bookmakerKey: bookmaker.key, bookmakerTitle: bookmaker.title, price: outcome.price } : null;
    })
    .filter((entry): entry is BookmakerPrice => entry !== null)
    .sort((a, b) => b.price - a.price);
}

function formatKickoff(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const oddsQuery = useMatchOdds(id);
  const [selection, setSelection] = useState<OutcomeKey>('home');

  const pricesByOutcome = useMemo(() => {
    if (!oddsQuery.data) return null;
    return {
      home: pricesForOutcome(oddsQuery.data, 'home'),
      draw: pricesForOutcome(oddsQuery.data, 'draw'),
      away: pricesForOutcome(oddsQuery.data, 'away'),
    };
  }, [oddsQuery.data]);

  if (oddsQuery.isLoading) {
    return <LoadingScreen label="Comparando casas de apuestas…" icon="🔍" />;
  }

  if (oddsQuery.isError) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>{oddsQuery.error.message}</Text>
        <GradientButton label="Reintentar" onPress={() => oddsQuery.refetch()} style={{ marginTop: spacing.lg }} />
      </View>
    );
  }

  if (!oddsQuery.data || !pricesByOutcome) return null;
  const data = oddsQuery.data;
  const flag = LEAGUE_FLAGS[data.sportKey] ?? '⚽';

  const selectedPrices = pricesByOutcome[selection];
  const best = selectedPrices[0];

  return (
    <View style={styles.container}>
      <LinearGradient colors={colors.gradientHero} style={styles.heroBackground} pointerEvents="none" />
      <View style={styles.heroOverlay} pointerEvents="none" />
      <Text style={styles.heroWatermark} pointerEvents="none">🏆</Text>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.leagueBadge}>
          <Text style={styles.leagueFlag}>{flag}</Text>
          <Text style={styles.leagueBadgeText}>{data.sportTitle}</Text>
        </View>

        <View style={styles.teamsRow}>
          <View style={styles.teamColumn}>
            <TeamLogo name={data.homeTeam} size={64} style={elevation.sm} />
            <Text style={styles.teamNameHero} numberOfLines={2}>{data.homeTeam}</Text>
          </View>
          <View style={styles.vsCircle}>
            <Text style={styles.vsCircleText}>VS</Text>
          </View>
          <View style={styles.teamColumn}>
            <TeamLogo name={data.awayTeam} size={64} style={elevation.sm} />
            <Text style={styles.teamNameHero} numberOfLines={2}>{data.awayTeam}</Text>
          </View>
        </View>

        <View style={styles.kickoffPill}>
          <View style={styles.kickoffDot} />
          <Text style={styles.kickoff}>{formatKickoff(data.commenceTime)}</Text>
        </View>

        <View style={styles.selectorRow}>
          <AnimatedOddsButton
            label={data.homeTeam}
            odds={pricesByOutcome.home[0]?.price ?? 0}
            selected={selection === 'home'}
            onPress={() => setSelection('home')}
            style={styles.selectorItem}
          />
          <AnimatedOddsButton
            label="Empate"
            odds={pricesByOutcome.draw[0]?.price ?? 0}
            selected={selection === 'draw'}
            onPress={() => setSelection('draw')}
            style={styles.selectorItem}
          />
          <AnimatedOddsButton
            label={data.awayTeam}
            odds={pricesByOutcome.away[0]?.price ?? 0}
            selected={selection === 'away'}
            onPress={() => setSelection('away')}
            style={styles.selectorItem}
          />
        </View>

        <Text style={styles.sectionTitle}>Mejor cuota — {outcomeName(data, selection)}</Text>
        {best ? (
          <Animated.View key={`best-${selection}`} entering={ZoomIn.duration(280).springify().damping(16)}>
            <LinearGradient
              colors={colors.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.bestCard, elevation.lg]}
            >
              <View style={styles.bestBadge}>
                <Text style={styles.bestBadgeText}>★ MEJOR CUOTA</Text>
              </View>
              <View style={styles.bestCardRow}>
                <View style={styles.bestCardLeft}>
                  <InitialsAvatar name={best.bookmakerTitle} size={44} palette={colors.avatarPalette} />
                  <View>
                    <Text style={styles.bestBookmaker}>{best.bookmakerTitle}</Text>
                    <Text style={styles.bestLabel}>de {selectedPrices.length} casas comparadas</Text>
                  </View>
                </View>
                <Text style={styles.bestPrice}>{best.price.toFixed(2)}</Text>
              </View>
            </LinearGradient>
          </Animated.View>
        ) : (
          <Text style={styles.emptyText}>Ninguna casa ofrece esta cuota todavía.</Text>
        )}

        <Text style={styles.sectionTitle}>Todas las casas</Text>
        <View key={`list-${selection}`} style={[styles.bookmakerList, elevation.sm]}>
          {selectedPrices.map((entry, index) => (
            <Animated.View
              key={entry.bookmakerKey}
              entering={FadeInDown.delay(Math.min(index, 10) * 35).duration(260)}
            >
              <View style={[styles.bookmakerRow, index === 0 && styles.bookmakerRowBest]}>
                <View style={styles.bookmakerLeft}>
                  <Text style={styles.rankNumber}>{index + 1}</Text>
                  <InitialsAvatar name={entry.bookmakerTitle} size={38} palette={colors.avatarPalette} />
                  <Text style={[styles.bookmakerTitle, index === 0 && styles.bookmakerBestText]} numberOfLines={1}>
                    {entry.bookmakerTitle}
                  </Text>
                </View>
                <Text style={[styles.bookmakerPrice, index === 0 && styles.bookmakerBestText]}>
                  {entry.price.toFixed(2)}
                </Text>
              </View>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  heroBackground: { position: 'absolute', top: 0, left: 0, right: 0, height: 300 },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
    backgroundColor: 'rgba(11,14,17,0.78)',
  },
  heroWatermark: {
    position: 'absolute',
    fontSize: 150,
    top: -20,
    right: -30,
    opacity: 0.08,
    transform: [{ rotate: '12deg' }],
  },
  content: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  centerContent: { alignItems: 'center', justifyContent: 'center' },
  errorText: { ...typography.body, color: colors.danger, textAlign: 'center' },
  leagueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'center',
    backgroundColor: colors.glassOverlay,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: radii.pill,
    paddingVertical: 5,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  leagueFlag: { fontSize: 14 },
  leagueBadgeText: { ...typography.caption, fontSize: 13, color: colors.textSecondary, fontFamily: fonts.bold },
  teamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  teamColumn: { alignItems: 'center', width: 108 },
  teamNameHero: {
    ...typography.subtitle,
    fontSize: 15,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  vsCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.glassOverlay,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vsCircleText: { ...typography.caption, fontFamily: fonts.extrabold, color: colors.textSecondary },
  kickoffPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  kickoffDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent, marginRight: spacing.xs },
  kickoff: { ...typography.body, color: colors.textSecondary, textTransform: 'capitalize' },
  selectorRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  selectorItem: { flex: 1 },
  sectionTitle: { ...typography.caption, fontSize: 13, color: colors.textMuted, marginBottom: spacing.sm, marginTop: spacing.lg, letterSpacing: 0.5, textTransform: 'uppercase' },
  bestCard: {
    borderRadius: radii.lg,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  bestBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: radii.pill,
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.md,
  },
  bestBadgeText: { ...typography.caption, color: colors.background, fontFamily: fonts.extrabold, letterSpacing: 0.5 },
  bestCardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bestCardLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexShrink: 1 },
  bestBookmaker: { ...typography.subtitle, fontSize: 18, color: colors.background, fontFamily: fonts.extrabold },
  bestLabel: { ...typography.caption, color: colors.background, opacity: 0.75, marginTop: 2 },
  bestPrice: { ...typography.display, fontSize: 34, color: colors.background },
  emptyText: { ...typography.body, color: colors.textSecondary },
  bookmakerList: { backgroundColor: colors.surface, borderRadius: radii.lg, overflow: 'hidden' },
  bookmakerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  bookmakerRowBest: { backgroundColor: colors.surfaceAlt },
  bookmakerLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexShrink: 1 },
  rankNumber: { ...typography.caption, color: colors.textMuted, fontFamily: fonts.bold, width: 16 },
  bookmakerTitle: { ...typography.body, fontSize: 16, fontFamily: fonts.semibold, color: colors.textPrimary, flexShrink: 1 },
  bookmakerBestText: { color: colors.primary, fontFamily: fonts.extrabold },
  bookmakerPrice: { ...typography.mono, fontSize: 18, color: colors.textPrimary },
});

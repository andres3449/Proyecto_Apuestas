// Catálogo vivo de src/design-system — ver DESIGN_SYSTEM.md para el detalle de
// cada efecto. Pantalla de referencia para desarrollo, no forma parte del flujo
// de usuario final de la app.
import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';

import { colors, spacing, typography } from '../src/design-system/tokens';
import {
  GradientButton,
  SkeletonLoader,
  GlassCard,
  SwipeCard,
  AnimatedTabBar,
  PressableScale,
  LoadingScreen,
  InitialsAvatar,
  AnimatedOddsButton,
  AnimatedBalance,
  BetSlipSheet,
  WinConfetti,
  WinConfettiHandle,
  LiveScoreTicker,
} from '../src/design-system/effects';

export default function DesignSystemScreen() {
  const [tab, setTab] = useState(0);
  const [balance, setBalance] = useState(1250.4);
  const [homeOdds, setHomeOdds] = useState(1.85);
  const [homeScore, setHomeScore] = useState(1);
  const [showLoading, setShowLoading] = useState(false);
  const betSlipRef = useRef<BottomSheet>(null);
  const confettiRef = useRef<WinConfettiHandle>(null);

  if (showLoading) {
    return (
      <PressableScale onPress={() => setShowLoading(false)} style={{ flex: 1 }}>
        <LoadingScreen label="Tocá para volver" icon="✨" />
      </PressableScale>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.h2}>Genéricos</Text>

        <Section title="GradientButton">
          <GradientButton label="Depositar" onPress={() => setBalance((b) => b + 50)} />
        </Section>

        <Section title="SkeletonLoader">
          <SkeletonLoader width="80%" height={16} style={{ marginBottom: spacing.sm }} />
          <SkeletonLoader width="60%" height={16} />
        </Section>

        <Section title="GlassCard">
          <GlassCard>
            <Text style={styles.cardText}>Efecto glassmorphism sobre cualquier fondo</Text>
          </GlassCard>
        </Section>

        <Section title="AnimatedTabBar">
          <AnimatedTabBar tabs={['Fútbol', 'Tenis', 'NBA']} activeIndex={tab} onChange={setTab} />
        </Section>

        <Section title="SwipeCard (arrastrar)">
          <View style={{ height: 140 }}>
            <SwipeCard onSwipeLeft={() => {}} onSwipeRight={() => {}}>
              <GlassCard>
                <Text style={styles.cardText}>Deslizá esta tarjeta ↔</Text>
              </GlassCard>
            </SwipeCard>
          </View>
        </Section>

        <Section title="PressableScale (tocá la tarjeta)">
          <PressableScale onPress={() => {}}>
            <GlassCard>
              <Text style={styles.cardText}>Se hunde levemente al tocar</Text>
            </GlassCard>
          </PressableScale>
        </Section>

        <Section title="LoadingScreen (pantalla completa)">
          <GradientButton label="Ver pantalla de carga" variant="accent" onPress={() => setShowLoading(true)} />
        </Section>

        <Section title="InitialsAvatar (mismo nombre = mismo color)">
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            {['Arsenal', 'Real Madrid', 'Bet365', 'Pinnacle', 'AC Milan'].map((name) => (
              <View key={name} style={{ alignItems: 'center', gap: spacing.xs }}>
                <InitialsAvatar name={name} size={48} palette={colors.avatarPalette} />
                <Text style={[styles.cardText, { fontSize: 11 }]}>{name}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Text style={styles.h2}>Apuestas / Fintech</Text>

        <Section title="AnimatedBalance">
          <AnimatedBalance value={balance} />
        </Section>

        <Section title="AnimatedOddsButton (tocá para simular cambio)">
          <AnimatedOddsButton
            label="Local"
            odds={homeOdds}
            onPress={() => setHomeOdds((o) => +(o + (Math.random() > 0.5 ? 0.1 : -0.1)).toFixed(2))}
          />
        </Section>

        <Section title="LiveScoreTicker">
          <LiveScoreTicker home="River" away="Boca" homeScore={homeScore} awayScore={0} minute="67" />
          <GradientButton
            label="+1 gol Local"
            variant="accent"
            style={{ marginTop: spacing.sm }}
            onPress={() => setHomeScore((s) => s + 1)}
          />
        </Section>

        <Section title="WinConfetti + BetSlipSheet">
          <GradientButton label="🎉 Simular ganancia" onPress={() => confettiRef.current?.burst()} />
          <GradientButton
            label="Abrir boleto de apuesta"
            variant="accent"
            style={{ marginTop: spacing.sm }}
            onPress={() => betSlipRef.current?.snapToIndex(1)}
          />
        </Section>
      </ScrollView>

      <BetSlipSheet ref={betSlipRef} selectionCount={2}>
        <Text style={styles.cardText}>1 x River gana (1.85)</Text>
      </BetSlipSheet>
      <WinConfetti ref={confettiRef} />
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 120 },
  h2: { ...typography.title, color: colors.textPrimary, marginTop: spacing.md, marginBottom: spacing.md },
  section: { marginBottom: spacing.xl },
  sectionTitle: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.sm },
  cardText: { ...typography.body, color: colors.textPrimary },
});

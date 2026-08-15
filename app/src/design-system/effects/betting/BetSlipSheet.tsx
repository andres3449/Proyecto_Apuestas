// Inspiración: bet slip deslizable de DraftKings / FanDuel — un panel inferior persistente
// que se expande con snap points en vez de un modal a pantalla completa.
import React, { forwardRef, PropsWithChildren, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import { colors, fonts, radii, spacing, typography } from '../../tokens';

type Props = PropsWithChildren<{
  selectionCount?: number;
}>;

export const BetSlipSheet = forwardRef<BottomSheet, Props>(({ children, selectionCount = 0 }, ref) => {
  const snapPoints = useMemo(() => ['12%', '55%'], []);

  return (
    <BottomSheet
      ref={ref}
      index={-1}
      snapPoints={snapPoints}
      backgroundStyle={styles.background}
      handleIndicatorStyle={styles.handle}
      backdropComponent={(props) => (
        <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={1} opacity={0.5} />
      )}
    >
      <BottomSheetView style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Boleto de apuesta</Text>
          {selectionCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{selectionCount}</Text>
            </View>
          )}
        </View>
        {children}
      </BottomSheetView>
    </BottomSheet>
  );
});

const styles = StyleSheet.create({
  background: { backgroundColor: colors.surface },
  handle: { backgroundColor: colors.border, width: 40 },
  content: { flex: 1, padding: spacing.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  title: { ...typography.subtitle, color: colors.textPrimary },
  badge: {
    marginLeft: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    minWidth: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: { ...typography.caption, color: colors.background, fontFamily: fonts.bold },
});

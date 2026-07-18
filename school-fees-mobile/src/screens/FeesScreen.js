import React, { useCallback } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fonts, money } from '../theme';
import { useStudent } from '../context/StudentContext';

export default function FeesScreen() {
  const { profile, refreshProfile } = useStudent();

  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile])
  );

  if (!profile) return null;

  return (
    <View style={styles.screen}>
      <Text style={styles.sectionTitle}>Fee breakdown</Text>
      <FlatList
        data={profile.feeStructure}
        keyExtractor={(item, idx) => item.item + idx}
        contentContainerStyle={{ paddingBottom: 12 }}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowLabel}>{item.item}</Text>
            <Text style={styles.mono}>{money(item.amount)}</Text>
          </View>
        )}
      />
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total due</Text>
        <Text style={styles.monoTotal}>{money(profile.totalDue)}</Text>
      </View>
      <View style={[styles.totalRow, styles.highlightRow]}>
        <Text style={styles.highlightLabel}>Outstanding</Text>
        <Text style={styles.monoHighlight}>{money(profile.outstanding)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper, padding: 20 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.paperLine,
    borderRadius: 10, padding: 14, marginBottom: 10,
  },
  rowLabel: { fontSize: 14.5, fontWeight: '500', color: colors.ink },
  mono: { fontFamily: fonts.mono, fontWeight: '600', color: colors.ink },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14,
    borderTopWidth: 2, borderTopColor: colors.paperLine, borderStyle: 'dashed',
  },
  totalLabel: { fontWeight: '600', fontSize: 14.5, color: colors.ink },
  monoTotal: { fontFamily: fonts.mono, fontWeight: '700', color: colors.ink },
  highlightRow: { borderTopWidth: 0 },
  highlightLabel: { fontWeight: '700', fontSize: 16, color: colors.rust },
  monoHighlight: { fontFamily: fonts.mono, fontWeight: '700', fontSize: 16, color: colors.rust },
});

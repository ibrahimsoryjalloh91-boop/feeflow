import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fonts, money } from '../theme';
import { useStudent } from '../context/StudentContext';

export default function DashboardScreen({ navigation }) {
  const { profile, refreshProfile } = useStudent();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshProfile();
    }, [refreshProfile])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshProfile();
    setRefreshing(false);
  };

  if (!profile) return null;

  const pct = profile.totalDue > 0
    ? Math.min((profile.totalPaid / profile.totalDue) * 100, 100)
    : 0;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.balanceCard}>
        <Text style={styles.label}>Outstanding balance</Text>
        <Text style={styles.balanceAmount}>{money(profile.outstanding)}</Text>
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${pct}%` }]} />
        </View>
        <View style={styles.splitRow}>
          <View>
            <Text style={styles.splitLabel}>Paid</Text>
            <Text style={styles.splitValue}>{money(profile.totalPaid)}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.splitLabel}>Total due</Text>
            <Text style={styles.splitValue}>{money(profile.totalDue)}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick actions</Text>

      <TouchableOpacity style={styles.quickBtn} onPress={() => navigation.navigate('Fees')}>
        <View style={styles.quickIcon}><Text style={styles.quickIconText}>§</Text></View>
        <Text style={styles.quickText}>View outstanding fees</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.quickBtn} onPress={() => navigation.navigate('Pay')}>
        <View style={styles.quickIcon}><Text style={styles.quickIconText}>+</Text></View>
        <Text style={styles.quickText}>Record a payment</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.quickBtn} onPress={() => navigation.navigate('History')}>
        <View style={styles.quickIcon}><Text style={styles.quickIconText}>≡</Text></View>
        <Text style={styles.quickText}>Payment history</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 20, paddingBottom: 40 },
  balanceCard: {
    backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.paperLine,
    borderRadius: 14, padding: 20, marginBottom: 20, alignItems: 'center',
  },
  label: { fontSize: 12.5, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  balanceAmount: { fontFamily: fonts.mono, fontSize: 30, fontWeight: '700', color: colors.rust, marginBottom: 14 },
  barTrack: { width: '100%', height: 8, borderRadius: 4, backgroundColor: colors.paperLine, overflow: 'hidden', marginBottom: 12 },
  barFill: { height: '100%', backgroundColor: colors.success },
  splitRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  splitLabel: { fontSize: 13, color: colors.muted },
  splitValue: { fontFamily: fonts.mono, fontSize: 14, fontWeight: '600', color: colors.ink },
  sectionTitle: { fontFamily: fonts.display, fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  quickBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white,
    borderWidth: 1.5, borderColor: colors.paperLine, borderRadius: 12, padding: 15, marginBottom: 10,
  },
  quickIcon: {
    width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: colors.gold,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper,
  },
  quickIconText: { fontFamily: fonts.display, fontWeight: '700', color: colors.gold },
  quickText: { fontWeight: '600', fontSize: 14.5, color: colors.ink },
});

import React, { useCallback } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fonts, money } from '../theme';
import { useStudent } from '../context/StudentContext';

export default function HistoryScreen() {
  const { payments, refreshPayments } = useStudent();

  useFocusEffect(
    useCallback(() => {
      refreshPayments();
    }, [refreshPayments])
  );

  return (
    <View style={styles.screen}>
      <Text style={styles.sectionTitle}>Payment history</Text>
      {payments.length === 0 ? (
        <Text style={styles.empty}>No payments recorded yet.</Text>
      ) : (
        <FlatList
          data={payments}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 12 }}
          renderItem={({ item }) => (
            <View style={styles.receiptCard}>
              <View style={styles.receiptTop}>
                <Text style={styles.receiptAmount}>{money(item.amount)}</Text>
                <Text style={styles.receiptNo}>{item.receiptNo}</Text>
              </View>
              <View style={styles.receiptMeta}>
                <Text style={styles.metaText}>{item.method}</Text>
                <Text style={styles.metaText}>{item.date}</Text>
              </View>
              <View style={styles.receiptMetaLast}>
                <Text style={styles.metaText}>Ref: {item.reference}</Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper, padding: 20 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  empty: { color: colors.muted, fontSize: 14, textAlign: 'center', marginTop: 24 },
  receiptCard: {
    backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.paperLine,
    borderRadius: 10, padding: 16, marginBottom: 10,
  },
  receiptTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  receiptAmount: { fontFamily: fonts.mono, fontSize: 18, fontWeight: '700', color: colors.success },
  receiptNo: { fontFamily: fonts.mono, fontSize: 12, color: colors.muted },
  receiptMeta: {
    flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1,
    borderTopColor: colors.paperLine, borderStyle: 'dashed', paddingTop: 8, marginTop: 4,
  },
  receiptMetaLast: { marginTop: 4 },
  metaText: { fontSize: 12.5, color: colors.muted },
});

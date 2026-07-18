import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  Modal, Pressable,
} from 'react-native';
import { colors, fonts, money } from '../theme';
import { useStudent } from '../context/StudentContext';

const METHODS = ['Mobile Money', 'Bank Deposit', 'Cash', 'Cheque'];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function PayScreen({ navigation }) {
  const { recordPayment } = useStudent();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('');
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [methodPickerOpen, setMethodPickerOpen] = useState(false);
  const [receipt, setReceipt] = useState(null); // { amount, receiptNo }

  const submit = async () => {
    setError('');
    if (!method) { setError('Select a payment method.'); return; }
    if (!amount || Number(amount) <= 0) { setError('Enter a payment amount greater than 0.'); return; }

    setBusy(true);
    try {
      const result = await recordPayment({ amount: Number(amount), method, reference, date });
      setReceipt({ amount: result.payment.amount, receiptNo: result.payment.receiptNo });
      setAmount(''); setMethod(''); setReference(''); setDate(todayISO());
    } catch (e) {
      setError(e.message || 'Could not record the payment.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.sectionTitle}>Record a fee payment</Text>

      <View style={styles.card}>
        <View style={styles.field}>
          <Text style={styles.label}>Amount (Le)</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="0"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Payment method</Text>
          <TouchableOpacity style={styles.select} onPress={() => setMethodPickerOpen(true)}>
            <Text style={method ? styles.selectText : styles.selectPlaceholder}>
              {method || 'Select method'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Reference / transaction no.</Text>
          <TextInput
            style={styles.input}
            value={reference}
            onChangeText={setReference}
            placeholder="Optional"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={submit} disabled={busy}>
          <Text style={styles.buttonText}>{busy ? 'Recording…' : 'Record payment'}</Text>
        </TouchableOpacity>

        {!!error && <Text style={styles.error}>{error}</Text>}
      </View>

      {/* Method picker modal */}
      <Modal visible={methodPickerOpen} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setMethodPickerOpen(false)}>
          <View style={styles.modalCard}>
            {METHODS.map((m) => (
              <TouchableOpacity
                key={m}
                style={styles.modalOption}
                onPress={() => { setMethod(m); setMethodPickerOpen(false); }}
              >
                <Text style={styles.modalOptionText}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Receipt confirmation modal */}
      <Modal visible={!!receipt} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.stampCard}>
            <View style={styles.stampSeal}><Text style={styles.stampSealText}>✓</Text></View>
            <Text style={styles.stampTitle}>Payment recorded</Text>
            {receipt && (
              <>
                <Text style={styles.stampAmount}>{money(receipt.amount)}</Text>
                <Text style={styles.stampReceipt}>{receipt.receiptNo}</Text>
              </>
            )}
            <TouchableOpacity
              style={styles.button}
              onPress={() => { setReceipt(null); navigation.navigate('Home'); }}
            >
              <Text style={styles.buttonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  card: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.paperLine, borderRadius: 14, padding: 20 },
  field: { marginBottom: 16 },
  label: {
    fontSize: 12.5, fontWeight: '600', color: colors.inkSoft, marginBottom: 6,
    textTransform: 'uppercase', letterSpacing: 0.4,
  },
  input: {
    borderWidth: 1.5, borderColor: colors.paperLine, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, backgroundColor: colors.white,
    color: colors.ink,
  },
  select: {
    borderWidth: 1.5, borderColor: colors.paperLine, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, backgroundColor: colors.white,
  },
  selectText: { fontSize: 15, color: colors.ink },
  selectPlaceholder: { fontSize: 15, color: colors.muted },
  button: { backgroundColor: colors.ink, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: colors.paper, fontWeight: '600', fontSize: 15 },
  error: { color: colors.rust, fontSize: 13, marginTop: 10, textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(27,58,75,0.55)', alignItems: 'center', justifyContent: 'center' },
  modalCard: { backgroundColor: colors.white, borderRadius: 14, width: '80%', overflow: 'hidden' },
  modalOption: { padding: 16, borderBottomWidth: 1, borderBottomColor: colors.paperLine },
  modalOptionText: { fontSize: 15, color: colors.ink, fontWeight: '500' },
  stampCard: {
    backgroundColor: colors.paper, borderRadius: 16, padding: 32, alignItems: 'center',
    width: '82%', borderWidth: 3, borderColor: colors.gold,
  },
  stampSeal: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: colors.success,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  stampSealText: { color: colors.white, fontSize: 28 },
  stampTitle: { fontFamily: fonts.display, fontWeight: '700', fontSize: 18, color: colors.ink, marginBottom: 6 },
  stampAmount: { fontFamily: fonts.mono, fontSize: 22, fontWeight: '700', color: colors.rust, marginBottom: 4 },
  stampReceipt: { fontFamily: fonts.mono, fontSize: 12.5, color: colors.muted, marginBottom: 20 },
});

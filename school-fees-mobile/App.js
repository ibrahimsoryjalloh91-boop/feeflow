import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { colors, fonts, money } from './src/theme';

const DEFAULT_SERVER = 'https://seven-humans-shave.loca.lt';
const DEFAULT_STUDENT_ID = '11079';
const TIMEOUT_MS = 10000;

export default function App() {
  const [serverAddress, setServerAddress] = useState(DEFAULT_SERVER);
  const [studentId, setStudentId] = useState(DEFAULT_STUDENT_ID);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [studentInfo, setStudentInfo] = useState(null);
  const [ledgerItems, setLedgerItems] = useState([]);

  const loadLedger = async () => {
    setError('');
    setStudentInfo(null);
    setLedgerItems([]);

    const trimmedServer = serverAddress.trim();
    const trimmedId = studentId.trim();

    if (!trimmedServer || !trimmedId) {
      setError('Please provide both server address and student ID.');
      return;
    }

    setLoading(true);

    try {
      const url = `${trimmedServer.replace(/\/$/, '')}/student/${encodeURIComponent(trimmedId)}`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        let payload = null;
        try {
          payload = text ? JSON.parse(text) : null;
        } catch {
          payload = null;
        }
        const message = payload?.error || `Server responded with ${response.status}`;
        throw new Error(message);
      }

      const data = await response.json();
      const ledger = Array.isArray(data.ledger)
        ? data.ledger
        : Array.isArray(data.payments)
        ? data.payments
        : Array.isArray(data.feeStructure)
        ? data.feeStructure
        : [];

      const student = data.student
        ? {
            name: data.student.name || 'Unknown name',
            year: data.student.className || 'Unknown year',
            balance:
              typeof data.outstanding === 'number'
                ? data.outstanding
                : typeof data.balance === 'number'
                ? data.balance
                : typeof data.totalDue === 'number'
                ? data.totalDue
                : 0,
          }
        : null;

      if (!student) {
        throw new Error('Invalid student payload received from server.');
      }

      setStudentInfo(student);
      setLedgerItems(ledger);
    } catch (fetchError) {
      const message =
        fetchError.name === 'AbortError'
          ? 'Request timed out after 10 seconds.'
          : fetchError.message || 'Unknown error occurred.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const renderLedgerItem = ({ item, index }) => {
    const label =
      item.name || item.method || item.reference || item.description || `Entry ${index + 1}`;
    const amount =
      item.amount != null
        ? money(item.amount)
        : item.total != null
        ? money(item.total)
        : item.balance != null
        ? money(item.balance)
        : '';
    const extra = item.date ? ` • ${item.date}` : '';

    return (
      <View style={styles.row}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{amount}{extra}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.seal}>
            <Text style={styles.sealText}>F</Text>
          </View>
          <Text style={styles.title}>FeeFlow</Text>
          <Text style={styles.subtitle}>School Fees Tracker</Text>

          <View style={styles.field}>
            <Text style={styles.label}>SERVER ADDRESS</Text>
            <TextInput
              style={styles.input}
              value={serverAddress}
              onChangeText={setServerAddress}
              placeholder="https://seven-humans-shave.loca.lt"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              editable={!loading}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>STUDENT ID</Text>
            <TextInput
              style={styles.input}
              value={studentId}
              onChangeText={setStudentId}
              placeholder="11079"
              autoCapitalize="characters"
              autoCorrect={false}
              editable={!loading}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={loadLedger}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.paper} />
            ) : (
              <Text style={styles.buttonText}>Open my ledger</Text>
            )}
          </TouchableOpacity>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {studentInfo ? (
            <View style={styles.card}>
              <Text style={styles.cardHeading}>Student</Text>
              <Text style={styles.cardLabel}>Name</Text>
              <Text style={styles.cardValue}>{studentInfo.name}</Text>
              <Text style={styles.cardLabel}>Year</Text>
              <Text style={styles.cardValue}>{studentInfo.year}</Text>
              <Text style={styles.cardLabel}>Balance</Text>
              <Text style={styles.cardValue}>{money(studentInfo.balance)}</Text>
            </View>
          ) : null}

          {ledgerItems.length > 0 ? (
            <View style={styles.listContainer}>
              <Text style={styles.listTitle}>Ledger</Text>
              <FlatList
                data={ledgerItems}
                keyExtractor={(_, index) => String(index)}
                renderItem={renderLedgerItem}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<Text style={styles.emptyText}>No ledger entries found.</Text>}
              />
            </View>
          ) : studentInfo ? (
            <Text style={styles.emptyText}>No ledger entries found.</Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.paper },
  container: { flex: 1 },
  content: { padding: 24, alignItems: 'center' },
  seal: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2.5,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    backgroundColor: 'rgba(201,162,39,0.1)',
  },
  sealText: { fontFamily: fonts.display, fontSize: 28, fontWeight: '700', color: colors.gold },
  title: { fontFamily: fonts.display, fontSize: 32, fontWeight: '700', color: colors.ink, marginBottom: 4 },
  subtitle: { color: colors.muted, marginBottom: 28, fontSize: 14 },
  field: { width: '100%', marginBottom: 16 },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.inkSoft,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  input: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: colors.paperLine,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    backgroundColor: colors.paper,
    color: colors.ink,
  },
  button: {
    width: '100%',
    backgroundColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: { backgroundColor: '#5b6d7e' },
  buttonText: { color: colors.paper, fontWeight: '600', fontSize: 15 },
  errorText: { color: colors.rust, fontSize: 13, marginTop: 14, textAlign: 'center' },
  card: {
    width: '100%',
    backgroundColor: colors.paper,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1.5,
    borderColor: colors.paperLine,
    marginTop: 24,
  },
  cardHeading: { fontFamily: fonts.display, fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  cardLabel: { fontSize: 12.5, color: colors.inkSoft, marginTop: 12 },
  cardValue: { fontSize: 16, fontWeight: '600', color: colors.ink, marginTop: 4 },
  listContainer: { width: '100%', marginTop: 24 },
  listTitle: { fontFamily: fonts.display, fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  list: { paddingBottom: 32 },
  row: {
    backgroundColor: colors.paper,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.paperLine,
    padding: 14,
    marginBottom: 12,
  },
  rowLabel: { fontSize: 14, fontWeight: '700', color: colors.ink },
  rowValue: { marginTop: 6, fontSize: 13, color: colors.inkSoft },
  emptyText: { marginTop: 16, color: colors.muted, fontSize: 14, textAlign: 'center' },
});

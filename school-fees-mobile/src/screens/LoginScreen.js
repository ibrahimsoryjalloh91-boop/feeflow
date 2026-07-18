import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, fonts } from '../theme';
import { useStudent } from '../context/StudentContext';

export default function LoginScreen() {
  const { login } = useStudent();
  const [serverUrl, setServerUrlLocal] = useState('http://localhost:3000');
  const [studentId, setStudentIdLocal] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('lastServerUrl').then((saved) => {
      if (saved) setServerUrlLocal(saved);
    });
  }, []);

  const handleLogin = async () => {
    setError('');
    if (!serverUrl.trim()) { setError('Enter your server address.'); return; }
    if (!studentId.trim()) { setError('Enter a student ID.'); return; }

    setBusy(true);
    try {
      await login(serverUrl, studentId);
    } catch (e) {
      setError(e.message || 'Could not reach the server.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.seal}>
          <Text style={styles.sealText}>F</Text>
        </View>
        <Text style={styles.title}>FeeFlow</Text>
        <Text style={styles.subtitle}>School Fees Tracker</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Server address</Text>
          <TextInput
            style={styles.input}
            value={serverUrl}
            onChangeText={setServerUrlLocal}
            placeholder="https://famous-berries-count.loca.lt"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Student ID</Text>
          <TextInput
            style={styles.input}
            value={studentId}
            onChangeText={setStudentIdLocal}
            placeholder="e.g. STU001"
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={busy}>
          <Text style={styles.buttonText}>{busy ? 'Opening…' : 'Open my ledger'}</Text>
        </TouchableOpacity>

        {busy && <ActivityIndicator size="small" color={colors.ink} style={styles.spinner} />}
        {!!error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.hint}>
          Try <Text style={styles.bold}>STU001</Text> or <Text style={styles.bold}>STU002</Text> (demo records){'\n'}
          On a physical phone, use your computer's local network IP, not "localhost".
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.paper },
  container: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  seal: {
    width: 64, height: 64, borderRadius: 32, borderWidth: 2.5, borderColor: colors.gold,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  sealText: { fontFamily: fonts.display, fontSize: 28, fontWeight: '700', color: colors.gold },
  title: { fontFamily: fonts.display, fontSize: 32, fontWeight: '700', color: colors.ink },
  subtitle: { color: colors.muted, marginTop: 2, marginBottom: 32, fontSize: 14 },
  field: { width: '100%', marginBottom: 16 },
  label: {
    fontSize: 12.5, fontWeight: '600', color: colors.inkSoft, marginBottom: 6,
    textTransform: 'uppercase', letterSpacing: 0.4,
  },
  input: {
    width: '100%', borderWidth: 1.5, borderColor: colors.paperLine, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, backgroundColor: colors.white,
    color: colors.ink,
  },
  button: {
    width: '100%', backgroundColor: colors.ink, borderRadius: 10, paddingVertical: 14,
    alignItems: 'center', marginTop: 4,
  },
  buttonText: { color: colors.paper, fontWeight: '600', fontSize: 15 },
  error: { color: colors.rust, fontSize: 13, marginTop: 12, textAlign: 'center' },
  spinner: { marginTop: 10 },
  hint: { color: colors.muted, fontSize: 12.5, marginTop: 20, textAlign: 'center', lineHeight: 18 },
  bold: { fontWeight: '700', color: colors.ink },
});

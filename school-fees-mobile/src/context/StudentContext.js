import React, { createContext, useContext, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api';

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  const [serverUrl, setServerUrl] = useState('http://localhost:3000');
  const [studentId, setStudentId] = useState(null);
  const [profile, setProfile] = useState(null); // { student, feeStructure, totalDue, totalPaid, outstanding }
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshProfile = useCallback(async (url = serverUrl, id = studentId) => {
    if (!url || !id) return;
    const data = await api.getStudent(url, id);
    setProfile(data);
    return data;
  }, [serverUrl, studentId]);

  const refreshPayments = useCallback(async (url = serverUrl, id = studentId) => {
    if (!url || !id) return;
    const data = await api.getPayments(url, id);
    setPayments(data);
    return data;
  }, [serverUrl, studentId]);

  const login = useCallback(async (url, id) => {
    setLoading(true);
    try {
      const cleanUrl = url.trim().replace(/\/$/, '');
      const cleanId = id.trim().toUpperCase();
      const data = await api.getStudent(cleanUrl, cleanId);
      setServerUrl(cleanUrl);
      setStudentId(cleanId);
      setProfile(data);
      await AsyncStorage.setItem('lastServerUrl', cleanUrl);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setStudentId(null);
    setProfile(null);
    setPayments([]);
  }, []);

  const recordPayment = useCallback(async (paymentInput) => {
    const result = await api.recordPayment(serverUrl, studentId, paymentInput);
    await refreshProfile();
    await refreshPayments();
    return result;
  }, [serverUrl, studentId, refreshProfile, refreshPayments]);

  return (
    <StudentContext.Provider
      value={{
        serverUrl,
        setServerUrl,
        studentId,
        profile,
        payments,
        loading,
        login,
        logout,
        refreshProfile,
        refreshPayments,
        recordPayment,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
}

export function useStudent() {
  const ctx = useContext(StudentContext);
  if (!ctx) throw new Error('useStudent must be used inside StudentProvider');
  return ctx;
}

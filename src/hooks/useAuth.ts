import { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth';

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  // AsyncStorage is like localStorage but works on mobile
  // It's async so we must await it
  const saveSession = async (token: string, email: string) => {
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('email', email);
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setError('');
      setLoading(true);
      const res = await authApi.login(email, password);
      await saveSession(res.data.access_token, res.data.email);
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message ?? 'Login failed';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string): Promise<boolean> => {
    try {
      setError('');
      setLoading(true);
      const res = await authApi.register(email, password);
      await saveSession(res.data.access_token, res.data.email);
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message ?? 'Registration failed';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('email');
  };

  return { login, register, logout, loading, error };
}
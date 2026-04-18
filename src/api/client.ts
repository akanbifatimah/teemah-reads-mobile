import axios, { InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
const BASE_URL = 'http://YOUR_LOCAL_IP:3000';

const client = axios.create({ baseURL: BASE_URL });

client.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If token expires, clear storage — navigation handled in the hook
client.interceptors.response.use(
  (res:any) => res,
  async (err:any) => {
    if (err.response?.status === 401) {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('email');
    }
    return Promise.reject(err);
  }
);

export default client;
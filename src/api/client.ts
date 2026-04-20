// import axios, { InternalAxiosRequestConfig } from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// // const BASE_URL = 'http://192.168.200.10:3000';
// // Special IP for Android emulator only
// // const BASE_URL = 'http://10.0.2.2:3000';
// const BASE_URL = process.env.EXPO_PUBLIC_API_URL ;

// const client = axios.create({ baseURL: BASE_URL });

// client.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
//   const token = await AsyncStorage.getItem('token');
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// // If token expires, clear storage — navigation handled in the hook
// client.interceptors.response.use(
//   (res:any) => res,
//   async (err:any) => {
//     if (err.response?.status === 401) {
//       await AsyncStorage.removeItem('token');
//       await AsyncStorage.removeItem('email');
//     }
//     return Promise.reject(err);
//   }
// );

// export default client;

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3000';

const client = axios.create({ baseURL: BASE_URL });

// Attach token to every request automatically
client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Log errors and handle expired tokens
client.interceptors.response.use(
  (res) => res,
  async (err) => {
    // These logs appear in your Expo terminal
    console.log('API Error status:', err.response?.status);
    console.log('API Error data:', err.response?.data);
    console.log('API Error message:', err.message);
    console.log('API Error url:', err.config?.url);

    if (err.response?.status === 401) {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('email');
    }
    return Promise.reject(err);
  }
);

export default client;
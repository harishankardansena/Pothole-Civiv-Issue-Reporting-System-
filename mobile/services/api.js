import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// host address may vary depending on emulator/device; keep it in sync with where the server is running
// Android emulator uses 10.0.2.2 to reach localhost, iOS simulator can use localhost, a real device needs the computer's LAN IP
import { Platform } from 'react-native';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL || // Use EXPO_PUBLIC_API_URL natively if set
  process.env.API_URL || // allow overriding via env for web or CI
  (Platform.OS === 'android'
    ? 'http://10.0.2.2:5000/api'
    : 'http://localhost:5000/api');

// Create api instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to add the auth token to requests
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers['x-auth-token'] = token;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;

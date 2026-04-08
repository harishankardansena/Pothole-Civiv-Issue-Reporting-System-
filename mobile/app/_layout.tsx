import { Stack } from 'expo-router/stack';
import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, ActivityIndicator } from 'react-native';
import { AuthProvider } from '../context/AuthContext';

export default function Layout() {
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const inAuthGroup = segments[0] === '(auth)';

        if (!token && !inAuthGroup) {
          router.replace('/(auth)/login');
        } else if (token && inAuthGroup) {
          router.replace('/(tabs)');
        }
      } catch (e) {
        console.error(e);
      }
    };

    checkAuth();
  }, [segments]);

  return (
    <AuthProvider>
      {/* expo-router will automatically pick up all files under /app. */}
      {/* apply common options here and drop explicit group screens which trigger warnings */}
      <Stack screenOptions={{ headerShown: false }} />
    </AuthProvider>
  );
}

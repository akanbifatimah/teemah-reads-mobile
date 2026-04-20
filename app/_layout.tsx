import { Stack } from 'expo-router';

// Clean and simple — no toast provider needed
export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
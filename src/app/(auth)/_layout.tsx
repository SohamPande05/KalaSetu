import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="artisan-login" />
      <Stack.Screen name="customer-login" />
      <Stack.Screen name="artisan-registration" />
    </Stack>
  );
}

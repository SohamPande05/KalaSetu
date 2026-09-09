import { Stack } from 'expo-router';

export default function ArtisanLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="home" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="orders" />
      <Stack.Screen name="orders/[id]" />
      <Stack.Screen name="orders/prepare" />
      <Stack.Screen name="orders/shipped" />
      <Stack.Screen name="orders/completed" />
      <Stack.Screen name="messages" />
      <Stack.Screen name="inquiries/[id]" />
      <Stack.Screen name="inquiries/voice-reply" />
      <Stack.Screen name="inquiries/create-quote" />
      <Stack.Screen name="inquiries/quote-sent" />
      <Stack.Screen name="products/index" />
      <Stack.Screen name="products/add" />
      <Stack.Screen name="products/voice-record" />
      <Stack.Screen name="products/ai-processing" />
      <Stack.Screen name="products/review" />
      <Stack.Screen name="products/price-recommendation" />
      <Stack.Screen name="products/success" />
      <Stack.Screen name="products/[id]" />
    </Stack>
  );
}

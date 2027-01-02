import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function ArtisanLayout() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const verifyArtisanSession = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!active) return;
      if (!userData.user) {
        router.replace('/artisan-login');
        return;
      }

      const [{ data: profile }, { data: artisan }] = await Promise.all([
        supabase.from('profiles').select('role').eq('id', userData.user.id).maybeSingle(),
        supabase.from('artisans').select('id').eq('id', userData.user.id).maybeSingle(),
      ]);
      if (!active) return;

      if (!profile || profile.role !== 'artisan') {
        router.replace('/artisan-login');
        return;
      }
      if (!artisan) {
        router.replace('/artisan-registration');
      }
    };

    void verifyArtisanSession();
    return () => {
      active = false;
    };
  }, [router]);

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

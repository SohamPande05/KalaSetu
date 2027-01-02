import { useEffect, useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { supabase } from '@/lib/supabase';

export default function CustomerAccountScreen() {
  const router = useRouter();
  const [account, setAccount] = useState<{ fullName: string | null; email?: string } | null>();
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!user) {
        if (authError && authError.name !== 'AuthSessionMissingError' && authError.status !== 401) {
          throw authError;
        }
        if (active) setAccount(null);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', user.id)
        .maybeSingle();
      if (profileError) throw profileError;

      if (active) {
        setAccount(profile?.role === 'customer'
          ? { fullName: profile.full_name, email: user.email }
          : null);
      }
    }

    void loadAccount().catch(() => {
      if (active) setError('Could not load your account. Sign out and try again.');
    });
    return () => { active = false; };
  }, []);

  async function signOut() {
    setSigningOut(true);
    setError('');
    try {
      const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
      if (signOutError) throw signOutError;
      router.replace('/customer-login');
    } catch {
      setError('Could not sign out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  }

  if (account === null) return <Redirect href="/customer-login" />;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>Your KalaSetu account</Text>
        {account?.fullName && <Text style={styles.name}>{account.fullName}</Text>}
        {account?.email && <Text style={styles.email}>{account.email}</Text>}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        {account || error ? (
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
            {account && (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace('/catalog' as any)}
                style={[styles.button, { backgroundColor: Colors.secondary }]}
              >
                <Text style={styles.buttonText}>Browse Crafts</Text>
              </Pressable>
            )}
            <Pressable accessibilityRole="button" disabled={signingOut} onPress={signOut} style={styles.button}>
              <Text style={styles.buttonText}>{signingOut ? 'Signing out…' : 'Sign out'}</Text>
            </Pressable>
          </View>
        ) : <ActivityIndicator color={Colors.primary} accessibilityLabel="Loading account" />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background, padding: 24, justifyContent: 'center' },
  card: { width: '100%', maxWidth: 480, alignSelf: 'center', gap: 16, padding: 24, borderRadius: 20, backgroundColor: Colors.surface },
  title: { color: Colors.text, fontSize: 26, fontWeight: '700' },
  name: { color: Colors.text, fontSize: 18, fontWeight: '600' },
  email: { color: Colors.textSecondary, fontSize: 16 },
  error: { color: Colors.error },
  button: { alignSelf: 'flex-start', borderRadius: 12, backgroundColor: Colors.primary, paddingVertical: 12, paddingHorizontal: 20 },
  buttonText: { color: Colors.white, fontWeight: '600' },
});

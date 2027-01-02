import { useEffect, useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { formatInquiryTime, listMySentInquiries, type InquiryRecord } from '@/lib/inquiries';
import { supabase } from '@/lib/supabase';

export default function CustomerAccountScreen() {
  const router = useRouter();
  const [account, setAccount] = useState<{ fullName: string | null; email?: string } | null>();
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [inquiriesError, setInquiriesError] = useState('');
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
        if (profile?.role === 'customer') {
          setAccount({ fullName: profile.full_name, email: user.email });
          try {
            const sent = await listMySentInquiries();
            if (active) setInquiries(sent);
          } catch (inqErr) {
            if (active) {
              setInquiriesError(
                inqErr instanceof Error ? inqErr.message : 'Could not load your inquiries.'
              );
            }
          }
        } else {
          setAccount(null);
        }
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
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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

        {account && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>My Inquiries ({inquiries.length})</Text>
            {inquiriesError ? (
              <Text style={styles.error}>{inquiriesError}</Text>
            ) : inquiries.length === 0 ? (
              <Text style={styles.email}>
                You haven’t contacted any artisans yet. Browse the catalog to send an inquiry.
              </Text>
            ) : (
              inquiries.map((inq) => (
                <View key={inq.id} style={styles.inquiryCard}>
                  <View style={styles.inquiryHeader}>
                    <Text style={styles.inquiryTitle} numberOfLines={1}>
                      {inq.product_title || 'Craft inquiry'}
                    </Text>
                    <Text style={styles.statusPill}>{inq.status.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.inquiryBody}>{inq.message}</Text>
                  {inq.artisan_reply && (
                    <View style={styles.replyBox}>
                      <Text style={styles.replyLabel}>Artisan replied:</Text>
                      <Text style={styles.replyBody}>{inq.artisan_reply}</Text>
                    </View>
                  )}
                  <Text style={styles.timeText}>{formatInquiryTime(inq.created_at)}</Text>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: 24, gap: 16, flexGrow: 1, justifyContent: 'center' },
  card: { width: '100%', maxWidth: 480, alignSelf: 'center', gap: 16, padding: 24, borderRadius: 20, backgroundColor: Colors.surface },
  title: { color: Colors.text, fontSize: 26, fontWeight: '700' },
  sectionTitle: { color: Colors.text, fontSize: 18, fontWeight: '700' },
  name: { color: Colors.text, fontSize: 18, fontWeight: '600' },
  email: { color: Colors.textSecondary, fontSize: 15, lineHeight: 21 },
  error: { color: Colors.error },
  button: { alignSelf: 'flex-start', borderRadius: 12, backgroundColor: Colors.primary, paddingVertical: 12, paddingHorizontal: 20 },
  buttonText: { color: Colors.white, fontWeight: '600' },
  inquiryCard: {
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: 14,
    padding: 12,
    gap: 6,
    backgroundColor: Colors.background,
  },
  inquiryHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  inquiryTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: Colors.text },
  statusPill: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.primary,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  inquiryBody: { fontSize: 14, color: Colors.text, lineHeight: 20 },
  replyBox: {
    backgroundColor: Colors.secondarySoft,
    borderRadius: 10,
    padding: 10,
    gap: 2,
  },
  replyLabel: { fontSize: 11, fontWeight: '700', color: Colors.secondary },
  replyBody: { fontSize: 13, color: Colors.text, lineHeight: 19 },
  timeText: { fontSize: 11, color: Colors.textSecondary },
});

import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Platform,
  StatusBar,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import HeroCardStack from '@/components/hero-card-stack';
import EmailPasswordAuthForm from '@/components/email-password-auth-form';

import { Colors as COLORS } from '@/constants/colors';

export default function ArtisanLoginScreen() {
  const router = useRouter();
  const handleSignedIn = useCallback(({ needsArtisanSetup }: { needsArtisanSetup: boolean }) => {
    router.replace(needsArtisanSetup ? '/artisan-registration' : '/home');
  }, [router]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      <View style={[StyleSheet.absoluteFill, { zIndex: -1, pointerEvents: 'none' }]}>
        <View style={styles.topRightWash} />
        <View style={styles.leftWash} />
        <View style={styles.bottomRightWash} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable accessibilityRole="button" onPress={handleBack} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.textSecondary} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <View style={styles.headerCenter}>
            <MaterialCommunityIcons name="hand-heart-outline" size={20} color={COLORS.text} />
            <Text style={styles.headerTitle}>KalaSetu</Text>
          </View>
          
          <View style={{ width: 60 }} />
        </View>

        <View style={styles.titleSection}>
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>ARTISAN & SELLER</Text>
          </View>
          <Text style={styles.mainTitle}>Artisan access</Text>
          <Text style={styles.subtitle}>
            Manage your craft, reach buyers, and grow your market.
          </Text>
        </View>

        <View style={styles.loginCard}>
          <EmailPasswordAuthForm
            expectedRole="artisan"
            onSignedIn={handleSignedIn}
          />
        </View>

        <HeroCardStack />

        <View style={styles.benefitsContainer}>
          <View style={styles.benefitRow}>
            <MaterialCommunityIcons name="check-circle" size={18} color={COLORS.sage} />
            <Text style={styles.benefitText}>Create and manage your digital catalog</Text>
          </View>
          <View style={styles.benefitRow}>
            <MaterialCommunityIcons name="check-circle" size={18} color={COLORS.sage} />
            <Text style={styles.benefitText}>Reach customers beyond your local market</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  topRightWash: {
    position: 'absolute',
    top: -50,
    right: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#F6DED1',
    opacity: 0.5,
  },
  leftWash: {
    position: 'absolute',
    top: '33%',
    left: -80,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: COLORS.sageSoft,
    opacity: 0.2,
  },
  bottomRightWash: {
    position: 'absolute',
    bottom: -40,
    right: -50,
    width: 200,
    height: 200,
    borderTopLeftRadius: 120,
    backgroundColor: '#FBE4D6',
    opacity: 0.4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    zIndex: 10,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  backText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  headerCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    zIndex: -1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  badgeContainer: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 183, 0.7)',
    marginBottom: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 1.5,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 20,
  },
  loginCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 183, 0.7)',
    elevation: 3,
    shadowColor: '#251911',
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    marginTop: 10,
  },
  benefitsContainer: {
    marginTop: 20,
    paddingHorizontal: 6,
    gap: 8,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  benefitText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
  },
});

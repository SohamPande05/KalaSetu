import React, { useState } from 'react';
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
import HeroCardStack from '../components/hero-card-stack';

const COLORS = {
  background: '#FFF8F5',
  surface: '#FFFFFF',
  text: '#251911',
  textSecondary: '#57423B',
  primary: '#7F2500',
  primarySoft: '#FFEADE',
  sage: '#3F665C',
  sageSoft: '#BEE9DC',
  border: '#DEC0B7',
};

export default function ArtisanLoginScreen() {
  const router = useRouter();
  const [isConnecting, setIsConnecting] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleGoogleSignIn = () => {
    setIsConnecting(true);
    setTimeout(() => {
      setIsConnecting(false);
      router.push('/artisan-registration');
    }, 1500);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      <View style={[StyleSheet.absoluteFillObject, { zIndex: -1, pointerEvents: 'none' }]}>
        <View style={styles.topRightWash} />
        <View style={styles.leftWash} />
        <View style={styles.bottomRightWash} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backButton}>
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
          <Text style={styles.mainTitle}>Welcome back, Artisan</Text>
          <Text style={styles.subtitle}>
            Manage your craft, reach buyers, and grow your market.
          </Text>
        </View>

        <HeroCardStack />

        <View style={styles.loginCard}>
          <Text style={styles.cardTitle}>Sign in to continue</Text>
          
          <Pressable 
            style={({ pressed }) => [
              styles.googleButton,
              pressed && styles.buttonPressed,
              isConnecting && styles.buttonDisabled
            ]}
            onPress={handleGoogleSignIn}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <>
                <MaterialCommunityIcons name="loading" size={20} color={COLORS.primary} />
                <Text style={[styles.googleButtonText, { color: COLORS.primary }]}>Connecting to Google...</Text>
              </>
            ) : (
              <>
                <MaterialCommunityIcons name="google" size={20} color="#4285F4" />
                <Text style={styles.googleButtonText}>Sign in with Google</Text>
              </>
            )}
          </Pressable>
          
          <View style={styles.secureContainer}>
            <MaterialCommunityIcons name="lock" size={14} color={COLORS.sage} />
            <Text style={styles.secureText}>Secure sign-in with Google.</Text>
          </View>
        </View>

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

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            New to KalaSetu?{' '}
            <Text style={styles.footerLink}>Create Artisan Account</Text>
          </Text>
          <View style={styles.languageContainer}>
            <Text style={styles.languageLabel}>Language:</Text>
            <Pressable style={styles.languageSelector}>
              <Text style={styles.languageValue}>Marathi</Text>
              <MaterialCommunityIcons name="chevron-down" size={16} color={COLORS.text} />
            </Pressable>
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
  cardTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: 14,
  },
  googleButton: {
    width: '100%',
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
  },
  buttonPressed: {
    backgroundColor: '#FFF1EA',
    borderColor: '#8A726A',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  googleButtonText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.text,
  },
  secureContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
  },
  secureText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: COLORS.textSecondary,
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
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  footerLink: {
    color: COLORS.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  languageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
  },
  languageLabel: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
  },
  languageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  languageValue: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.text,
  },
});
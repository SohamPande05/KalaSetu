import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Platform,
  StatusBar,
  Share,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

import { Colors as COLORS } from '@/constants/colors';
import ArtisanBottomNav from '@/components/artisan-bottom-nav';
import { ScreenHeader } from '@/components/ui';
import { supabase } from '@/lib/supabase';

type CraftPassportData = {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  phoneNumber: string | null;
  craftEn: string;
  craftHi: string | null;
  stateName: string;
  districtName: string | null;
  experienceYears: number;
  story: string | null;
  isVerified: boolean;
  giTagStatus: boolean;
  communityMembers: number;
};

export default function CraftPassportScreen() {
  const router = useRouter();
  const [passport, setPassport] = useState<CraftPassportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadPassport = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) {
        setLoadError(userError.message);
        return;
      }
      if (!userData.user) {
        router.replace('/artisan-login');
        return;
      }

      const [profileResult, artisanResult] = await Promise.all([
        supabase
          .from('profiles')
          .select('full_name, avatar_url, phone_number')
          .eq('id', userData.user.id)
          .maybeSingle(),
        supabase
          .from('artisans')
          .select(`
            id,
            experience_years,
            story,
            is_verified,
            gi_tag_status,
            community_members,
            categories ( name_en, name_hi ),
            regions ( state_name, district_name )
          `)
          .eq('id', userData.user.id)
          .maybeSingle(),
      ]);

      if (profileResult.error) {
        setLoadError(profileResult.error.message);
        return;
      }
      if (artisanResult.error) {
        setLoadError(artisanResult.error.message);
        return;
      }
      if (!artisanResult.data) {
        router.replace('/artisan-registration');
        return;
      }

      const category = Array.isArray(artisanResult.data.categories)
        ? artisanResult.data.categories[0]
        : artisanResult.data.categories;
      const region = Array.isArray(artisanResult.data.regions)
        ? artisanResult.data.regions[0]
        : artisanResult.data.regions;

      setPassport({
        id: artisanResult.data.id,
        fullName: profileResult.data?.full_name?.trim() || 'Artisan',
        avatarUrl: profileResult.data?.avatar_url || null,
        phoneNumber: profileResult.data?.phone_number || null,
        craftEn: category?.name_en || 'Traditional Craft',
        craftHi: category?.name_hi || null,
        stateName: region?.state_name || 'India',
        districtName: region?.district_name || null,
        experienceYears: artisanResult.data.experience_years ?? 0,
        story: artisanResult.data.story || null,
        isVerified: Boolean(artisanResult.data.is_verified),
        giTagStatus: Boolean(artisanResult.data.gi_tag_status),
        communityMembers: artisanResult.data.community_members ?? 1,
      });
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load your Craft Passport.');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadPassport();
  }, [loadPassport]);

  const locationText = passport
    ? [passport.districtName, passport.stateName].filter(Boolean).join(', ')
    : '';
  const initials = passport
    ? passport.fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') || 'A'
    : 'A';

  const handleShare = async () => {
    if (!passport) {
      return;
    }
    try {
      await Share.share({
        title: `${passport.fullName} - Digital Craft Passport`,
        message: `View ${passport.fullName}'s ${passport.craftEn} Craft Passport from ${locationText} on KalaSetu!`,
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace('/artisan-login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      {/* Sticky Header */}
      <ScreenHeader
        title="My Craft Passport"
        subtitle="Artisan Studio"
        subtitleAbove={false}
        showLangPill={false}
        showVoiceBtn={false}
      />

      <ScrollView 
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={[styles.folioCard, { padding: 32, alignItems: 'center', gap: 12 }]}>
            <ActivityIndicator color={COLORS.primary} />
            <Text style={styles.bodyText}>Loading your Craft Passport...</Text>
          </View>
        ) : loadError || !passport ? (
          <View style={[styles.folioCard, { padding: 24, alignItems: 'center', gap: 12 }]}>
            <Text style={[styles.bodyText, { color: COLORS.error || '#93000a', textAlign: 'center' }]}>
              {loadError || 'Craft Passport not found.'}
            </Text>
            <Pressable style={styles.shareButton} onPress={loadPassport}>
              <Text style={styles.shareButtonText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* Passport Folio Card */}
            <View style={styles.folioCard}>
              
              {/* Banner */}
              <View style={styles.banner}>
                <View style={styles.passportBadge}>
                  <MaterialCommunityIcons name="shield-star-outline" size={14} color={COLORS.primaryDark} />
                  <Text style={styles.passportBadgeText}>ARTISAN CRAFT PASSPORT</Text>
                </View>
                <Text style={styles.artisanNameBig}>{passport.fullName}</Text>
                <Text style={styles.artisanSubtitle}>
                  {[passport.craftHi || passport.craftEn, locationText].filter(Boolean).join(' • ')}
                </Text>
              </View>

              <View style={styles.folioContent}>
                
                {/* Identity Row */}
                <View style={styles.identityRow}>
                  <View style={styles.avatarContainer}>
                    {passport.avatarUrl ? (
                      <Image 
                        source={{ uri: passport.avatarUrl }} 
                        style={styles.avatarLarge}
                        contentFit="cover"
                      />
                    ) : (
                      <View style={[styles.avatarLarge, { backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' }]}>
                        <Text style={{ fontSize: 26, fontWeight: '700', color: COLORS.primary }}>{initials}</Text>
                      </View>
                    )}
                    <View style={styles.verifiedBadge}>
                      <MaterialCommunityIcons
                        name={passport.isVerified ? 'check-decagram' : 'leaf'}
                        size={14}
                        color={COLORS.surface}
                      />
                    </View>
                  </View>
                  
                  <View style={styles.identityInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.artisanName}>{passport.fullName}</Text>
                    </View>
                    <Text style={styles.craftCategory}>{passport.craftEn}</Text>
                    <Text style={styles.craftLocale}>{locationText}</Text>
                    
                    <View style={styles.tagsRow}>
                      <View style={styles.tagYellow}>
                        <MaterialCommunityIcons name="history" size={12} color={COLORS.tertiary} />
                        <Text style={styles.tagTextDark}>{passport.experienceYears} years experience</Text>
                      </View>
                      <View style={styles.tagGreen}>
                        <MaterialCommunityIcons name="map-marker" size={12} color={COLORS.sage} />
                        <Text style={styles.tagTextDark}>{locationText}</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* My Story */}
                <View style={styles.sectionCard}>
                  <View style={styles.sectionHeader}>
                    <View style={[styles.iconBox, { backgroundColor: COLORS.primarySoft }]}>
                      <MaterialCommunityIcons name="book-open-variant" size={18} color={COLORS.primaryDark} />
                    </View>
                    <Text style={styles.sectionTitle}>My Story</Text>
                  </View>
                  <Text style={styles.bodyText}>
                    {passport.story || 'No craft story added yet. Tell buyers about your heritage and handmade process.'}
                  </Text>
                </View>

                {/* Details Grid */}
                <View style={styles.detailsGrid}>
                  <View style={styles.detailCard}>
                    <View style={[styles.iconBox, { backgroundColor: COLORS.sageSoft }]}>
                      <MaterialCommunityIcons name="palette-outline" size={18} color={COLORS.sage} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.detailTitle}>Craft Category</Text>
                      <Text style={styles.detailText}>{passport.craftEn}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.detailCard}>
                    <View style={[styles.iconBox, { backgroundColor: COLORS.primarySoft }]}>
                      <MaterialCommunityIcons name="shield-check-outline" size={18} color={COLORS.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.detailTitle}>Verification</Text>
                      <Text style={styles.detailText}>
                        {passport.isVerified ? 'Verified Artisan' : 'Pending Verification'}
                        {passport.giTagStatus ? ' • GI Tagged' : ''}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.detailCard}>
                    <View style={[styles.iconBox, { backgroundColor: '#FFDDb4' }]}>
                      <MaterialCommunityIcons name="account-group-outline" size={18} color={COLORS.tertiary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.detailTitle}>Workshop</Text>
                      <Text style={styles.detailText}>
                        {passport.communityMembers} {passport.communityMembers === 1 ? 'Maker' : 'Makers'}
                        {passport.phoneNumber ? ` • +91 ${passport.phoneNumber}` : ''}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* QR Verification */}
                <View style={styles.qrCard}>
                  <View style={styles.qrInfo}>
                    <View style={styles.qrHeader}>
                      <MaterialCommunityIcons name="qrcode-scan" size={16} color={COLORS.primary} />
                      <Text style={styles.qrHeaderText}>ARTISAN PASSPORT</Text>
                    </View>
                    <Text style={styles.qrTitle}>Share Your Profile</Text>
                    <Text style={styles.qrDesc}>
                      Directly share {passport.fullName}'s craft profile and studio collection with buyers.
                    </Text>
                    <View style={styles.verifiedRow}>
                      <MaterialCommunityIcons name="check-circle" size={14} color={COLORS.sage} />
                      <Text style={styles.verifiedText}>Direct Workshop Contact</Text>
                    </View>
                  </View>
                  
                  <View style={styles.qrGraphicContainer}>
                    <View style={styles.qrBox}>
                      <MaterialCommunityIcons name="qrcode" size={60} color={COLORS.text} />
                      <View style={styles.qrCenterLogo}>
                        <MaterialCommunityIcons name="hand-heart" size={14} color={COLORS.primary} />
                      </View>
                    </View>
                    <Text style={styles.qrStudioName}>
                      STUDIO {(passport.districtName || passport.stateName).toUpperCase()}
                    </Text>
                  </View>
                </View>

              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionSection}>
              <Pressable 
                style={({ pressed }) => [styles.shareButton, pressed && styles.shareButtonPressed]}
                onPress={handleShare}
              >
                <MaterialCommunityIcons name="share-variant" size={20} color={COLORS.surface} />
                <Text style={styles.shareButtonText}>Share Craft Passport</Text>
              </Pressable>
              <Pressable
                onPress={handleSignOut}
                style={{ alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 16 }}
              >
                <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: '600' }}>Sign Out</Text>
              </Pressable>
              <View style={styles.supportNote}>
                <MaterialCommunityIcons name="heart" size={14} color={COLORS.sage} />
                <Text style={styles.supportNoteText}>
                  Direct support to {passport.fullName} • {locationText}
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Persistent Bottom Navigation */}
      <ArtisanBottomNav activeTab="profile" />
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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100, // Space for bottom nav
  },
  folioCard: {
    backgroundColor: COLORS.surfaceLowest,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: COLORS.text,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  banner: {
    backgroundColor: COLORS.surfaceHigh,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  passportBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  passportBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
    letterSpacing: 0.5,
  },
  artisanNameBig: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  artisanSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    marginTop: 2,
  },
  folioContent: {
    padding: 16,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarLarge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: COLORS.primarySoft,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.sage,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.surfaceLowest,
  },
  identityInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  artisanName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  voiceBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceBtnActive: {
    backgroundColor: COLORS.primary,
  },
  craftCategory: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  craftLocale: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  tagYellow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF1EA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#c1ebdf',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagTextDark: {
    fontSize: 11,
    fontWeight: '600',
    color: '#274e45', // Dark green for contrast
  },
  voiceToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFEDE4',
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.primarySoft,
  },
  voiceToastTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  voiceToastText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  sectionCard: {
    backgroundColor: '#FFF1EA',
    padding: 16,
    borderRadius: 16,
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.textMuted,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featureText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.sage,
  },
  dot: {
    color: COLORS.border,
  },
  detailsGrid: {
    gap: 8,
    marginTop: 16,
  },
  detailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF1EA',
    padding: 12,
    borderRadius: 16,
  },
  detailTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  detailText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  statBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surfaceLowest,
    padding: 10,
    borderRadius: 12,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 22,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  qrCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceHigh,
    padding: 16,
    borderRadius: 16,
    marginTop: 16,
  },
  qrInfo: {
    flex: 1,
    paddingRight: 12,
  },
  qrHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qrHeaderText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  qrTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 4,
  },
  qrDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 16,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.sage,
  },
  qrGraphicContainer: {
    alignItems: 'center',
  },
  qrBox: {
    width: 80,
    height: 80,
    backgroundColor: COLORS.surfaceLowest,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: COLORS.text,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  qrCenterLogo: {
    position: 'absolute',
    width: 20,
    height: 20,
    backgroundColor: COLORS.surfaceLowest,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrStudioName: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 6,
    letterSpacing: 1,
  },
  actionSection: {
    marginTop: 16,
    alignItems: 'center',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.primary,
    width: '100%',
    height: 54,
    borderRadius: 27,
    shadowColor: COLORS.primaryDark,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  shareButtonPressed: {
    transform: [{ scale: 0.98 }],
    backgroundColor: COLORS.primaryDark,
  },
  shareButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.surface,
  },
  supportNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
  },
  supportNoteText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: Platform.OS === 'ios' ? 16 : 0,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  navItemActive: {
    backgroundColor: 'rgba(159, 60, 22, 0.1)',
  },
  navText: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 4,
  },
  navTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.surfaceLowest,
  }
});

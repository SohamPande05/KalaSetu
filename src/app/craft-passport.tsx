import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Platform,
  StatusBar,
  Image,
  Animated,
  Share,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const COLORS = {
  background: '#FFF8F5',
  surface: '#FFFFFF',
  surfaceHigh: '#FCE3D6',
  surfaceLow: '#FFF1EA',
  surfaceLowest: '#FFFFFF',
  text: '#251911',
  textMuted: '#57423B',
  primary: '#9F3C16',
  primaryDark: '#7F2500',
  primarySoft: '#FFDBCF',
  sage: '#3F665C',
  sageSoft: '#BEE8DC',
  tertiary: '#805200',
  border: '#DEC0B7',
};

export default function CraftPassportScreen() {
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(false);
  const toastAnim = useRef(new Animated.Value(0)).current;

  const toggleVoice = () => {
    if (isPlaying) {
      // Hide Toast
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setIsPlaying(false));
    } else {
      // Show Toast
      setIsPlaying(true);
      Animated.spring(toastAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }).start();

      // Auto hide after 4.5 seconds
      setTimeout(() => {
        Animated.timing(toastAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setIsPlaying(false));
      }, 4500);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        title: 'Savitri Tai - Digital Craft Passport',
        message: 'View Savitri Tai\'s Authentic GI Tag Authenticated Bamboo Weaver profile from Kolhapur on KalaSetu!',
        url: 'https://kalasetu.com/artisan/savitri-tai', // Mock URL
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const toastStyle = {
    opacity: toastAnim,
    transform: [
      {
        translateY: toastAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0], // slide up slightly
        }),
      },
    ],
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="rgba(255,248,245,0.9)" />
      
      {/* Sticky Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}>
            <MaterialCommunityIcons name="hand-heart-outline" size={18} color={COLORS.primary} />
          </View>
          <View>
            <Text style={styles.headerTitle}>My Craft Passport</Text>
            <Text style={styles.headerSubtitle}>Artisan Studio</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <Pressable style={styles.langPill}>
            <MaterialCommunityIcons name="microphone" size={16} color={COLORS.sage} />
            <Text style={styles.langText}>मराठी</Text>
          </Pressable>
          <View style={styles.profilePicBox}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&h=200&auto=format&fit=crop' }} 
              style={styles.profilePicSmall} 
            />
          </View>
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Passport Folio Card */}
        <View style={styles.folioCard}>
          
          {/* Banner */}
          <View style={styles.banner}>
            <View style={styles.passportBadge}>
              <MaterialCommunityIcons name="shield-star-outline" size={14} color={COLORS.primaryDark} />
              <Text style={styles.passportBadgeText}>ARTISAN CRAFT PASSPORT</Text>
            </View>
            <Text style={styles.artisanNameBig}>Savitri Tai</Text>
            <Text style={styles.artisanSubtitle}>बांबू व वेत हस्तशिल्प • Kolhapur, Maharashtra</Text>
          </View>

          <View style={styles.folioContent}>
            
            {/* Identity Row */}
            <View style={styles.identityRow}>
              <View style={styles.avatarContainer}>
                <Image 
                  source={{ uri: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&h=300&auto=format&fit=crop' }} 
                  style={styles.avatarLarge} 
                />
                <View style={styles.verifiedBadge}>
                  <MaterialCommunityIcons name="leaf" size={14} color={COLORS.surface} />
                </View>
              </View>
              
              <View style={styles.identityInfo}>
                <View style={styles.nameRow}>
                  <Text style={styles.artisanName}>Savitri Tai</Text>
                  <Pressable 
                    style={[styles.voiceBtn, isPlaying && styles.voiceBtnActive]} 
                    onPress={toggleVoice}
                  >
                    <MaterialCommunityIcons 
                      name="volume-high" 
                      size={18} 
                      color={isPlaying ? COLORS.surface : COLORS.primary} 
                    />
                  </Pressable>
                </View>
                <Text style={styles.craftCategory}>Bamboo & Cane Crafts</Text>
                <Text style={styles.craftLocale}>वेताची कला • Kolhapur, Maharashtra</Text>
                
                <View style={styles.tagsRow}>
                  <View style={styles.tagYellow}>
                    <MaterialCommunityIcons name="history" size={12} color={COLORS.tertiary} />
                    <Text style={styles.tagTextDark}>22 years experience</Text>
                  </View>
                  <View style={styles.tagGreen}>
                    <MaterialCommunityIcons name="map-marker" size={12} color={COLORS.sage} />
                    <Text style={styles.tagTextDark}>Kolhapur, MH</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Voice Toast */}
            {isPlaying && (
              <Animated.View style={[styles.voiceToast, toastStyle]}>
                <MaterialCommunityIcons name="record-voice-over" size={24} color={COLORS.primary} style={{ opacity: 0.8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.voiceToastTitle}>आवाज सुरू आहे (Audio playing)</Text>
                  <Text style={styles.voiceToastText} numberOfLines={1}>"माझे नाव सावित्री ताई, कोल्हापूरची बांबू कारागीर..."</Text>
                </View>
              </Animated.View>
            )}

            {/* My Story */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={[styles.iconBox, { backgroundColor: COLORS.primarySoft, color: COLORS.primaryDark }]}>
                  <MaterialCommunityIcons name="book-open-variant" size={18} color={COLORS.primaryDark} />
                </View>
                <Text style={styles.sectionTitle}>My Story</Text>
              </View>
              <Text style={styles.bodyText}>
                For over two decades, I have practiced traditional twill hand-weaving passed down through three generations of women in our Kolhapur village. We harvest wild, sustainable river bamboo and shape each basket and vessel by hand with zero synthetic glues or artificial chemicals.
              </Text>
              <View style={styles.featureRow}>
                <View style={styles.featureItem}>
                  <MaterialCommunityIcons name="leaf" size={14} color={COLORS.sage} />
                  <Text style={styles.featureText}>Wild River Bamboo</Text>
                </View>
                <Text style={styles.dot}>•</Text>
                <View style={styles.featureItem}>
                  <MaterialCommunityIcons name="hammer-wrench" size={14} color={COLORS.sage} />
                  <Text style={styles.featureText}>Zero Synthetic Glues</Text>
                </View>
              </View>
            </View>

            {/* Details Grid */}
            <View style={styles.detailsGrid}>
              <View style={styles.detailCard}>
                <View style={[styles.iconBox, { backgroundColor: COLORS.sageSoft }]}>
                  <MaterialCommunityIcons name="tshirt-crew-outline" size={18} color={COLORS.sage} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailTitle}>Technique</Text>
                  <Text style={styles.detailText}>Hand Weaving & Twill Interlock</Text>
                </View>
              </View>
              
              <View style={styles.detailCard}>
                <View style={[styles.iconBox, { backgroundColor: COLORS.primarySoft }]}>
                  <MaterialCommunityIcons name="pine-tree" size={18} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailTitle}>Materials</Text>
                  <Text style={styles.detailText}>Bamboo & Natural Plant Fibers</Text>
                </View>
              </View>
              
              <View style={styles.detailCard}>
                <View style={[styles.iconBox, { backgroundColor: '#FFDDb4' }]}>
                  <MaterialCommunityIcons name="family-tree" size={18} color={COLORS.tertiary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailTitle}>Tradition</Text>
                  <Text style={styles.detailText}>Passed down through 3 generations</Text>
                </View>
              </View>
            </View>

            {/* Community Impact */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={[styles.iconBox, { backgroundColor: COLORS.sageSoft }]}>
                  <MaterialCommunityIcons name="account-group" size={18} color={COLORS.sage} />
                </View>
                <Text style={styles.sectionTitle}>Community & Ecological Impact</Text>
              </View>
              <Text style={styles.bodyText}>
                Supporting local rural livelihood and ecological stewardship in Kolhapur through sustainable harvesting and shared craft knowledge.
              </Text>
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <View style={[styles.statIcon, { backgroundColor: COLORS.sageSoft }]}>
                    <MaterialCommunityIcons name="tree-outline" size={18} color={COLORS.sage} />
                  </View>
                  <View>
                    <Text style={[styles.statValue, { color: COLORS.sage }]}>100%</Text>
                    <Text style={styles.statLabel}>River Bamboo</Text>
                  </View>
                </View>
                <View style={styles.statBox}>
                  <View style={[styles.statIcon, { backgroundColor: COLORS.primarySoft }]}>
                    <MaterialCommunityIcons name="account-multiple" size={18} color={COLORS.primary} />
                  </View>
                  <View>
                    <Text style={[styles.statValue, { color: COLORS.primary }]}>14</Text>
                    <Text style={styles.statLabel}>Women Weavers</Text>
                  </View>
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
                <Text style={styles.qrTitle}>Scan to View Profile</Text>
                <Text style={styles.qrDesc}>Directly share and view Savitri Tai's genuine craft profile & studio collection.</Text>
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
                <Text style={styles.qrStudioName}>STUDIO KOLHAPUR</Text>
              </View>
            </View>

          </View>
        </View>

        {/* Action Button */}
        <View style={styles.actionSection}>
          <Pressable 
            style={({ pressed }) => [styles.shareButton, pressed && styles.shareButtonPressed]}
            onPress={handleShare}
          >
            <MaterialCommunityIcons name="share-variant" size={20} color={COLORS.surface} />
            <Text style={styles.shareButtonText}>Share Craft Passport (WhatsApp / PDF)</Text>
          </Pressable>
          <View style={styles.supportNote}>
            <MaterialCommunityIcons name="heart" size={14} color={COLORS.sage} />
            <Text style={styles.supportNoteText}>Direct support to artisan collective • Savitri Tai, Kolhapur</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <Pressable style={styles.navItem} onPress={() => router.replace('/artisan-home')}>
          <MaterialCommunityIcons name="home-outline" size={24} color={COLORS.textMuted} />
          <Text style={styles.navText}>Home</Text>
        </Pressable>
        <Pressable style={styles.navItem}>
          <MaterialCommunityIcons name="package-variant" size={24} color={COLORS.textMuted} />
          <Text style={styles.navText}>Products</Text>
        </Pressable>
        <Pressable style={styles.navItem}>
          <MaterialCommunityIcons name="shopping-outline" size={24} color={COLORS.textMuted} />
          <Text style={styles.navText}>Orders</Text>
        </Pressable>
        <Pressable style={styles.navItem}>
          <View>
            <MaterialCommunityIcons name="message-outline" size={24} color={COLORS.textMuted} />
            <View style={styles.badge} />
          </View>
          <Text style={styles.navText}>Messages</Text>
        </Pressable>
        <Pressable style={[styles.navItem, styles.navItemActive]}>
          <MaterialCommunityIcons name="badge-account-horizontal" size={24} color={COLORS.primary} />
          <Text style={[styles.navText, styles.navTextActive]}>Profile</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: 'rgba(255,248,245,0.85)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(222, 192, 183, 0.4)',
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.text,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.sageSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.sage,
  },
  profilePicBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceHigh,
    padding: 2,
  },
  profilePicSmall: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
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

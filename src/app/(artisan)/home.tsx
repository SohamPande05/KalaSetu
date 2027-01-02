import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Platform,
  StatusBar,
  Animated,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { Colors as COLORS } from '@/constants/colors';
import ArtisanBottomNav from '@/components/artisan-bottom-nav';
import { ScreenHeader } from '@/components/ui';
import { supabase } from '@/lib/supabase';

function getGreetingPrefix(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function ArtisanHomeScreen() {
  const router = useRouter();
  const [artisanName, setArtisanName] = useState('Artisan');
  const [productCount, setProductCount] = useState(0);
  const [inquiryCount, setInquiryCount] = useState(0);
  const [newInquiryCount, setNewInquiryCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadSummary = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!active || !userData.user) return;
      const uid = userData.user.id;

      const [profileRes, productsRes, inquiriesRes, newInquiriesRes] = await Promise.all([
        supabase.from('profiles').select('full_name').eq('id', uid).maybeSingle(),
        supabase.from('products').select('id', { count: 'exact', head: true }).eq('artisan_id', uid),
        supabase.from('inquiries').select('id', { count: 'exact', head: true }).eq('artisan_id', uid),
        supabase
          .from('inquiries')
          .select('id', { count: 'exact', head: true })
          .eq('artisan_id', uid)
          .eq('status', 'new'),
      ]);

      if (!active) return;
      if (profileRes.data?.full_name?.trim()) {
        setArtisanName(profileRes.data.full_name.trim());
      }
      setProductCount(productsRes.count ?? 0);
      setInquiryCount(inquiriesRes.count ?? 0);
      setNewInquiryCount(newInquiriesRes.count ?? 0);
    };

    void loadSummary();
    return () => {
      active = false;
    };
  }, []);
  
  // Greeting Audio State
  const [isGreetingPlaying, setIsGreetingPlaying] = useState(false);
  const greetingFade = useRef(new Animated.Value(0)).current;

  // Inquiry Audio State
  const [isInquiryPlaying, setIsInquiryPlaying] = useState(false);

  const toggleGreetingAudio = () => {
    if (isGreetingPlaying) {
      Animated.timing(greetingFade, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setIsGreetingPlaying(false));
    } else {
      setIsGreetingPlaying(true);
      Animated.timing(greetingFade, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      setTimeout(() => {
        Animated.timing(greetingFade, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setIsGreetingPlaying(false));
      }, 4500);
    }
  };

  const toggleInquiryAudio = () => {
    setIsInquiryPlaying(!isInquiryPlaying);
    if (!isInquiryPlaying) {
      setTimeout(() => {
        setIsInquiryPlaying(false);
      }, 3500);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      
      {/* Sticky Header */}
      <ScreenHeader
        title="Artisan Home"
        subtitle="Artisan Studio"
        subtitleAbove={false}
        showLangPill
        showVoiceBtn={false}
      />

      <ScrollView 
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting Section */}
        <View style={styles.greetingCard}>
          <View style={styles.greetingTopRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.greetingTitleRow}>
                <Text style={styles.greetingTitle}>{getGreetingPrefix()}, {artisanName}</Text>
                <Text style={styles.waveEmoji}>👋</Text>
              </View>
              <Text style={styles.greetingSub}>Your craft creates a brighter tomorrow.</Text>
            </View>
            <Pressable 
              style={[styles.audioBtn, isGreetingPlaying && styles.audioBtnActive]}
              onPress={toggleGreetingAudio}
            >
              <MaterialCommunityIcons 
                name="volume-high" 
                size={22} 
                color={isGreetingPlaying ? COLORS.surface : COLORS.primary} 
              />
            </Pressable>
          </View>

          {isGreetingPlaying && (
            <Animated.View style={[styles.greetingWaveContainer, { opacity: greetingFade }]}>
              <View style={styles.fakeWave}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <View key={i} style={[styles.waveBar, { height: 8 + Math.random() * 12 }]} />
                ))}
              </View>
              <Text style={styles.greetingWaveText}>वाचून दाखवत आहे... (Playing in Marathi)</Text>
            </Animated.View>
          )}
          
          {/* Decorative blur in bottom right */}
          <View style={styles.greetingDecor} />
        </View>

        {/* Bento Statistics Matrix */}
        <View style={styles.bentoGrid}>
          {/* Catalog */}
          <View style={styles.bentoCard}>
            <View style={styles.bentoTop}>
              <View style={[styles.bentoIconBox, { backgroundColor: COLORS.primarySoft }]}>
                <MaterialCommunityIcons name="palette-outline" size={20} color={COLORS.primary} />
              </View>
              <View style={styles.bentoBadge}>
                <Text style={styles.bentoBadgeText}>Catalog</Text>
              </View>
            </View>
            <View style={styles.bentoBottom}>
              <Text style={styles.bentoNumberText}>{productCount}</Text>
              <Text style={styles.bentoLabelText}>Products</Text>
            </View>
          </View>

          {/* Inquiries */}
          <View style={styles.bentoCard}>
            <View style={styles.bentoTop}>
              <View style={[styles.bentoIconBox, { backgroundColor: '#f6ded1' }]}>
                <MaterialCommunityIcons name="forum-outline" size={20} color={COLORS.textMuted} />
              </View>
              {newInquiryCount > 0 && (
                <View style={[styles.bentoBadge, { backgroundColor: COLORS.errorSoft }]}>
                  <View style={styles.newDot} />
                  <Text style={[styles.bentoBadgeText, { color: '#93000a' }]}>{newInquiryCount} New</Text>
                </View>
              )}
            </View>
            <View style={styles.bentoBottom}>
              <Text style={styles.bentoNumberText}>{inquiryCount}</Text>
              <Text style={styles.bentoLabelText}>Inquiries</Text>
            </View>
          </View>

          {/* Orders */}
          <View style={styles.bentoCard}>
            <View style={styles.bentoTop}>
              <View style={[styles.bentoIconBox, { backgroundColor: COLORS.secondarySoft }]}>
                <MaterialCommunityIcons name="truck-outline" size={20} color={COLORS.secondary} />
              </View>
              <View style={[styles.bentoBadge, { backgroundColor: 'rgba(166, 207, 195, 0.4)' }]}>
                <Text style={[styles.bentoBadgeText, { color: '#274e45' }]}>Active</Text>
              </View>
            </View>
            <View style={styles.bentoBottom}>
              <Text style={[styles.bentoNumberText, { color: COLORS.secondary }]}>3</Text>
              <Text style={styles.bentoLabelText}>Orders</Text>
            </View>
          </View>

          {/* Earnings */}
          <View style={styles.bentoCard}>
            <View style={styles.bentoTop}>
              <View style={[styles.bentoIconBox, { backgroundColor: COLORS.tertiarySoft }]}>
                <MaterialCommunityIcons name="cash" size={20} color={COLORS.tertiary} />
              </View>
              <View style={[styles.bentoBadge, { backgroundColor: 'rgba(254, 185, 86, 0.3)' }]}>
                <Text style={[styles.bentoBadgeText, { color: '#633f00' }]}>Monthly</Text>
              </View>
            </View>
            <View style={styles.bentoBottom}>
              <Text style={[styles.bentoEarningsText, { color: COLORS.tertiary }]}>₹24,500</Text>
              <Text style={styles.bentoLabelText}>Earnings</Text>
            </View>
          </View>
        </View>

        {/* Primary CTA Card */}
        <Pressable 
          style={({ pressed }) => [styles.ctaCard, pressed && styles.ctaCardPressed]}
          onPress={() => router.push('/products/add')}
        >
          <View style={styles.ctaContent}>
            <View style={styles.ctaTitleRow}>
              <MaterialCommunityIcons name="plus-circle" size={24} color={COLORS.surface} />
              <Text style={styles.ctaTitle}>Add New Product</Text>
            </View>
            <Text style={styles.ctaSub}>Take a photo and speak. We'll create the listing.</Text>
          </View>
          <View style={styles.ctaDecor} />
        </Pressable>

        {/* AI Insight Card */}
        <View style={styles.insightCard}>
          <View style={styles.insightHeader}>
            <View style={styles.insightTitleRow}>
              <MaterialCommunityIcons name="auto-fix" size={18} color={COLORS.primary} />
              <Text style={styles.insightTitle}>AI Insight</Text>
            </View>
            <View style={styles.trendingBadge}>
              <MaterialCommunityIcons name="trending-up" size={14} color="#00201a" />
              <Text style={styles.trendingBadgeText}>Trending Now</Text>
            </View>
          </View>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1596280459345-0371a5c10b74?q=80&w=400&h=200&auto=format&fit=crop' }} 
            style={styles.insightImage} 
          />
          <Text style={styles.insightDesc}>Bamboo products are getting more buyer interest this month.</Text>
          <View style={styles.insightFooter}>
            <Pressable style={styles.insightLinkRow}>
              <Text style={styles.insightLink}>View insight</Text>
              <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.primary} />
            </Pressable>
            <Text style={styles.insightTime}>Updated 2h ago</Text>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityTitle}>Recent Activity</Text>
            <Text style={styles.seeAllText}>See all</Text>
          </View>
          <View style={styles.activityCard}>
            <View style={styles.activityTopRow}>
              <View style={styles.activityIconBox}>
                <MaterialCommunityIcons name="storefront-outline" size={18} color="#00201a" />
              </View>
              <View style={styles.activityInfo}>
                <View style={styles.activityInfoTitleRow}>
                  <Text style={styles.activityInfoTitle}>New buyer inquiry</Text>
                  <Text style={styles.activityInfoShop}>• CraftConnect Store</Text>
                </View>
                <Text style={styles.activityInfoDesc}>50 bamboo baskets requested</Text>
              </View>
              <Pressable 
                style={[styles.activityAudioBtn, isInquiryPlaying && styles.activityAudioBtnActive]}
                onPress={toggleInquiryAudio}
              >
                <MaterialCommunityIcons 
                  name={isInquiryPlaying ? "pause" : "play"} 
                  size={20} 
                  color={isInquiryPlaying ? COLORS.surface : COLORS.textMuted} 
                />
              </Pressable>
            </View>
            <View style={styles.activityBottomRow}>
              <Pressable style={styles.replyBtn}>
                <MaterialCommunityIcons name="reply" size={16} color={COLORS.surface} />
                <Text style={styles.replyBtnText}>Reply Now</Text>
              </Pressable>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* Persistent Bottom Navigation */}
      <ArtisanBottomNav activeTab="home" />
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
  greetingCard: {
    backgroundColor: COLORS.surfaceLow,
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: COLORS.text,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  greetingTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  greetingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  greetingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  waveEmoji: {
    fontSize: 16,
  },
  greetingSub: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  audioBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioBtnActive: {
    backgroundColor: COLORS.primary,
  },
  greetingWaveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    zIndex: 2,
  },
  fakeWave: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 24,
  },
  waveBar: {
    width: 4,
    backgroundColor: COLORS.secondary,
    borderRadius: 2,
  },
  greetingWaveText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  greetingDecor: {
    position: 'absolute',
    right: -24,
    bottom: -24,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 219, 207, 0.4)', // primary-fixed/20
    zIndex: 1,
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  bentoCard: {
    width: '48%',
    backgroundColor: COLORS.surfaceLowest,
    borderRadius: 16,
    padding: 12,
    shadowColor: COLORS.text,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  bentoTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  bentoIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceLow,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  newDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.error,
  },
  bentoBadgeText: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  bentoBottom: {
    flexDirection: 'column',
  },
  bentoNumberText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  bentoEarningsText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  bentoLabelText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  ctaCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: COLORS.primaryDark,
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  ctaCardPressed: {
    transform: [{ scale: 0.98 }],
    backgroundColor: COLORS.primaryDark,
  },
  ctaContent: {
    alignItems: 'center',
    zIndex: 2,
    paddingVertical: 6,
  },
  ctaTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  ctaTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.surface,
  },
  ctaSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  ctaDecor: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 221, 180, 0.15)', // tertiary-fixed/25
    zIndex: 1,
  },
  insightCard: {
    backgroundColor: '#FFEAdf', // surface-container
    borderRadius: 16,
    padding: 14,
    marginBottom: 24,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  insightTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  trendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#bee8dc', // secondary-container
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trendingBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#00201a', // on-secondary-container
  },
  insightImage: {
    width: '100%',
    height: 110,
    borderRadius: 12,
    marginBottom: 12,
  },
  insightDesc: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 22,
  },
  insightFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  insightLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  insightLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  insightTime: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  activitySection: {
    marginBottom: 20,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  activityCard: {
    backgroundColor: COLORS.surfaceLowest,
    borderRadius: 16,
    padding: 14,
    shadowColor: COLORS.text,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  activityTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  activityIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#c1ebdf', // secondary-fixed
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: {
    flex: 1,
  },
  activityInfoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  activityInfoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  activityInfoShop: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  activityInfoDesc: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    marginTop: 2,
  },
  activityAudioBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityAudioBtnActive: {
    backgroundColor: COLORS.primary,
  },
  activityBottomRow: {
    marginTop: 12,
  },
  replyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.secondary,
    paddingVertical: 10,
    borderRadius: 12,
  },
  replyBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.surface,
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

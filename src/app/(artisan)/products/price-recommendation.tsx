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
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';

export default function PriceRecommendationScreen() {
  const router = useRouter();

  // Price adjustment state
  const [selectedPrice, setSelectedPrice] = useState(800);
  const minPrice = 500;
  const maxPrice = 1400;

  // Accordion state
  const [whyPriceExpanded, setWhyPriceExpanded] = useState(false);

  // Audio helper state
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const handleDecrease = () => {
    setSelectedPrice((prev) => Math.max(minPrice, prev - 50));
  };

  const handleIncrease = () => {
    setSelectedPrice((prev) => Math.min(maxPrice, prev + 50));
  };

  const toggleAudioGuide = () => {
    setIsAudioPlaying(!isAudioPlaying);
  };

  const handleAcceptPrice = () => {
    router.push('/products/success' as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Add Craft Product"
        subtitle="पायरी ५: योग्य किंमत ठरवा"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Audio Helper & Introduction */}
        <View style={styles.introSection}>
          <View style={styles.introTopRow}>
            <View style={styles.guidingShieldBadge}>
              <MaterialCommunityIcons name="auto-fix" size={16} color={COLORS.secondary} />
              <Text style={styles.guidingShieldText}>AI Guiding Shield</Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.audioGuideBtn,
                isAudioPlaying && styles.audioGuideBtnActive,
                pressed && styles.pressedState,
              ]}
              onPress={toggleAudioGuide}
            >
              <MaterialCommunityIcons
                name={isAudioPlaying ? 'waveform' : 'volume-high'}
                size={18}
                color={COLORS.primary}
              />
              <Text style={styles.audioGuideText}>
                {isAudioPlaying ? 'Playing Guide...' : 'Listen to pricing guide'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.introHeadingWrap}>
            <Text style={styles.headingTitle}>What should you charge?</Text>
            <Text style={styles.headingSubtitle}>
              AI suggests a fair selling range based on your handcrafted work.
            </Text>
            <Text style={styles.headingMarathi}>
              तुमच्या श्रमाचे आणि कलेचे योग्य मूल्य मिळवण्यासाठी शिफारस.
            </Text>
          </View>
        </View>

        {/* Product Snapshot Card */}
        <View style={styles.snapshotCard}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=300&auto=format&fit=crop',
            }}
            style={styles.snapshotThumb}
          />
          <View style={styles.snapshotMeta}>
            <Text style={styles.snapshotTag}>Verified Craft Submission</Text>
            <Text style={styles.snapshotTitle}>Handwoven Bamboo Basket</Text>
            <Text style={styles.snapshotDetail}>River Bamboo • 2 days dedicated handwork</Text>
          </View>
        </View>

        {/* Main Spotlight Recommendation Bento Card */}
        <View style={styles.recommendationCard}>
          <View style={styles.recommendationBadge}>
            <MaterialCommunityIcons name="thumb-up-outline" size={16} color={COLORS.primary} />
            <Text style={styles.recommendationBadgeText}>RECOMMENDED SELLING RANGE</Text>
          </View>

          <Text style={styles.priceRangeValue}>₹700 – ₹900</Text>

          <Text style={styles.priceRangeNotice}>
            Crafted to protect your livelihood and master skill.
          </Text>
          <Text style={styles.priceRangeMarathi}>
            कलाकाराच्या श्रमाचे संरक्षण करणारी न्याय्य किंमत.
          </Text>
        </View>

        {/* Visual Breakdown Bars (Fair Cost Foundation) */}
        <View style={styles.breakdownCard}>
          <View style={styles.breakdownHeader}>
            <Text style={styles.breakdownTitle}>Fair Cost Foundation</Text>
            <View style={styles.transparentShareWrap}>
              <MaterialCommunityIcons name="check-decagram" size={16} color={COLORS.secondary} />
              <Text style={styles.transparentShareText}>Transparent Fair Share</Text>
            </View>
          </View>

          <View style={styles.breakdownItems}>
            {/* 1. Raw Materials */}
            <View style={styles.breakdownRow}>
              <View style={styles.breakdownInfoRow}>
                <View style={styles.breakdownLeft}>
                  <View style={[styles.breakdownIconWrap, { backgroundColor: '#BEE8DC' }]}>
                    <MaterialCommunityIcons name="sprout" size={16} color={COLORS.secondary} />
                  </View>
                  <Text style={styles.breakdownItemName}>Natural Bamboo &amp; Fiber Materials</Text>
                </View>
                <Text style={styles.breakdownAmount}>₹300</Text>
              </View>
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: '42%', backgroundColor: COLORS.secondary }]} />
              </View>
            </View>

            {/* 2. Artisan Labor */}
            <View style={styles.breakdownRow}>
              <View style={styles.breakdownInfoRow}>
                <View style={styles.breakdownLeft}>
                  <View style={[styles.breakdownIconWrap, { backgroundColor: '#FFDDB4' }]}>
                    <MaterialCommunityIcons name="hand-back-right" size={16} color={COLORS.primary} />
                  </View>
                  <Text style={styles.breakdownItemName}>Your Work &amp; Dedicated Labor</Text>
                </View>
                <Text style={[styles.breakdownAmount, { color: COLORS.primary }]}>₹250</Text>
              </View>
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: '35%', backgroundColor: COLORS.primary }]} />
              </View>
            </View>

            {/* 3. Craft Complexity */}
            <View style={styles.breakdownRow}>
              <View style={styles.breakdownInfoRow}>
                <View style={styles.breakdownLeft}>
                  <View style={[styles.breakdownIconWrap, { backgroundColor: '#FCE3D6' }]}>
                    <MaterialCommunityIcons name="diamond-stone" size={16} color={COLORS.tertiary} />
                  </View>
                  <Text style={styles.breakdownItemName}>Intricate Detailing Skill</Text>
                </View>
                <Text style={[styles.breakdownAmount, { color: COLORS.tertiary }]}>+₹100</Text>
              </View>
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: '14%', backgroundColor: COLORS.tertiary }]} />
              </View>
            </View>

            {/* 4. City Demand */}
            <View style={styles.breakdownRow}>
              <View style={styles.breakdownInfoRow}>
                <View style={styles.breakdownLeft}>
                  <View style={[styles.breakdownIconWrap, { backgroundColor: '#F6DED1' }]}>
                    <MaterialCommunityIcons name="storefront-outline" size={16} color={COLORS.textSecondary} />
                  </View>
                  <Text style={styles.breakdownItemName}>Buyer Demand in Urban Centers</Text>
                </View>
                <Text style={styles.breakdownAmount}>+₹50</Text>
              </View>
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: '9%', backgroundColor: '#8A726A' }]} />
              </View>
            </View>
          </View>
        </View>

        {/* Interactive Explanation Accordion */}
        <View style={styles.accordionCard}>
          <Pressable
            style={styles.accordionHeader}
            onPress={() => setWhyPriceExpanded(!whyPriceExpanded)}
          >
            <View style={styles.accordionTitleRow}>
              <View style={styles.accordionIconCircle}>
                <MaterialCommunityIcons name="flare" size={20} color={COLORS.tertiary} />
              </View>
              <View>
                <Text style={styles.accordionTitle}>Why this price?</Text>
                <Text style={styles.accordionSubtitle}>Tap to see real-world factors</Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name={whyPriceExpanded ? 'chevron-up' : 'chevron-down'}
              size={22}
              color={COLORS.text}
            />
          </Pressable>

          {whyPriceExpanded && (
            <View style={styles.accordionBody}>
              <Text style={styles.accordionText}>
                We looked at your raw material costs, time spent, fine hand-weaving complexity, and direct recent purchases across <strong>Mumbai</strong> and <strong>Pune</strong> craft markets.
              </Text>
              <View style={styles.marketStatsGrid}>
                <View style={styles.marketStatBox}>
                  <Text style={styles.marketStatLabel}>Active Buyers</Text>
                  <Text style={styles.marketStatValue}>180+ buyers</Text>
                  <Text style={styles.marketStatNote}>High Festive Interest</Text>
                </View>
                <View style={styles.marketStatBox}>
                  <Text style={styles.marketStatLabel}>Similar Handcrafts</Text>
                  <Text style={styles.marketStatValue}>₹820 avg</Text>
                  <Text style={[styles.marketStatNote, { color: COLORS.primary }]}>Sold out this week</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* AI Trust Principle & Artisan Micro-Adjustment Stepper */}
        <View style={styles.stepperContainerCard}>
          <View style={styles.trustHeadlineRow}>
            <MaterialCommunityIcons name="scale-balance" size={20} color={COLORS.primary} />
            <Text style={styles.trustHeadlineText}>AI recommends. You decide.</Text>
          </View>
          <Text style={styles.trustSubtext}>
            You are the master of your craft. Fine-tune this price anytime to match your needs.
          </Text>

          {/* Stepper Controls */}
          <View style={styles.stepperRow}>
            <Pressable
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressedScale]}
              onPress={handleDecrease}
              accessibilityLabel="Decrease price by 50 rupees"
            >
              <MaterialCommunityIcons name="minus" size={22} color={COLORS.text} />
            </Pressable>

            <View style={styles.stepperDisplay}>
              <Text style={styles.selectedPriceText}>₹{selectedPrice}</Text>
              <Text style={styles.selectedPriceLabel}>Selected Price</Text>
            </View>

            <Pressable
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressedScale]}
              onPress={handleIncrease}
              accessibilityLabel="Increase price by 50 rupees"
            >
              <MaterialCommunityIcons name="plus" size={22} color={COLORS.text} />
            </Pressable>
          </View>
        </View>

        {/* Sticky Actions Container */}
        <View style={styles.actionsSection}>
          <Pressable
            style={({ pressed }) => [styles.acceptPriceBtn, pressed && styles.pressedScale]}
            onPress={handleAcceptPrice}
          >
            <MaterialCommunityIcons name="check-circle" size={22} color="#FFFFFF" />
            <Text style={styles.acceptPriceText}>Accept ₹{selectedPrice} Selling Price</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.customEntryBtn, pressed && styles.pressedState]}
            onPress={() => Alert.prompt?.('Custom Price', 'Enter price in ₹:', [
              { text: 'Cancel' },
              { text: 'Set', onPress: (val?: string) => val && setSelectedPrice(parseInt(val, 10) || selectedPrice) }
            ])}
          >
            <MaterialCommunityIcons name="pencil" size={18} color={COLORS.text} />
            <Text style={styles.customEntryText}>Custom Manual Entry</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 14,
  },
  introSection: {
    gap: 8,
  },
  introTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  guidingShieldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  guidingShieldText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  audioGuideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFEADF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  audioGuideBtnActive: {
    backgroundColor: '#C1EBDF',
  },
  audioGuideText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  introHeadingWrap: {
    marginTop: 4,
  },
  headingTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  headingSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headingMarathi: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  snapshotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 18,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  snapshotThumb: {
    width: 58,
    height: 58,
    borderRadius: 12,
  },
  snapshotMeta: {
    flex: 1,
  },
  snapshotTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  snapshotTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 1,
  },
  snapshotDetail: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  recommendationCard: {
    backgroundColor: '#FFF1EA',
    borderRadius: 22,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  recommendationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  recommendationBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.6,
  },
  priceRangeValue: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
    marginVertical: 4,
  },
  priceRangeNotice: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  priceRangeMarathi: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 2,
  },
  breakdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    gap: 12,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  breakdownTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  transparentShareWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  transparentShareText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  breakdownItems: {
    gap: 12,
  },
  breakdownRow: {
    backgroundColor: '#FFF8F5',
    padding: 12,
    borderRadius: 14,
    gap: 8,
  },
  breakdownInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  breakdownIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakdownItemName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  breakdownAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  progressBarTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F6DED1',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  accordionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accordionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  accordionIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFDDB4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accordionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  accordionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  accordionBody: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(222, 192, 183, 0.4)',
    gap: 10,
  },
  accordionText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  marketStatsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  marketStatBox: {
    flex: 1,
    backgroundColor: '#FFF1EA',
    padding: 10,
    borderRadius: 14,
  },
  marketStatLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  marketStatValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  marketStatNote: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondary,
    marginTop: 2,
  },
  stepperContainerCard: {
    backgroundColor: '#FCE3D6',
    borderRadius: 22,
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  trustHeadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  trustHeadlineText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  trustSubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 300,
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 28,
    marginTop: 4,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperDisplay: {
    alignItems: 'center',
  },
  selectedPriceText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
  },
  selectedPriceLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  actionsSection: {
    gap: 10,
    marginTop: 8,
  },
  acceptPriceBtn: {
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 4,
  },
  acceptPriceText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  customEntryBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#DEC0B7',
  },
  customEntryText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
  pressedState: {
    opacity: 0.7,
  },
});

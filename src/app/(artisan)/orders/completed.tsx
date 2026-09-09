import React from 'react';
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
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader, StatusBadge } from '@/components/ui';

export default function OrderCompletedScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Order Fulfillment"
        subtitle="पायरी ४: ऑर्डर पूर्ण आणि पैसे जमा"
        leftIconName="close"
        onBack={() => router.push('/orders' as any)}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Celebration Top Ribbon / Status Card */}
        <View style={styles.celebrationCard}>
          <View style={styles.ambientGlowTopRight} />
          <View style={styles.ambientGlowBottomLeft} />

          <View style={styles.celebrationHeaderRow}>
            <StatusBadge status="completed" variant="order" label="Order Delivered & Completed" />

            <Pressable style={styles.audioListenBtn}>
              <MaterialCommunityIcons name="volume-high" size={20} color={COLORS.primary} />
            </Pressable>
          </View>

          {/* Main Craft Highlight Split */}
          <View style={styles.craftHighlightRow}>
            <View style={styles.thumbWrap}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=400&auto=format&fit=crop',
                }}
                style={styles.craftThumb}
              />
              <View style={styles.checkMiniPill}>
                <MaterialCommunityIcons name="check" size={12} color="#FFFFFF" />
              </View>
            </View>

            <View style={styles.craftMeta}>
              <Text style={styles.fulfilledTag}>FULFILLED ORDER #OD-8842</Text>
              <Text style={styles.craftTitle}>Handwoven Bamboo Basket</Text>
              <View style={styles.craftMetaSubRow}>
                <Text style={styles.batchSizeText}>Batch of 50 pieces</Text>
                <View style={styles.dotSeparator} />
                <Text style={styles.totalPriceText}>Total: ₹40,000</Text>
              </View>
            </View>
          </View>

          {/* Buyer Credential Pill */}
          <View style={styles.buyerCredentialPill}>
            <View style={styles.storeIconCircle}>
              <MaterialCommunityIcons name="storefront" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.buyerMeta}>
              <Text style={styles.buyerLabel}>Buyer &amp; Destination</Text>
              <Text style={styles.buyerName} numberOfLines={1}>
                CraftConnect Store (Mumbai, MH)
              </Text>
            </View>
            <View style={styles.trustedBadge}>
              <MaterialCommunityIcons name="star" size={14} color={COLORS.secondary} />
              <Text style={styles.trustedText}>Trusted</Text>
            </View>
          </View>
        </View>

        {/* Earnings Credit Notification Card */}
        <View style={styles.earningsCard}>
          <View style={styles.earningsTopRow}>
            <View style={styles.earningsLeft}>
              <View style={styles.paymentsIconCircle}>
                <MaterialCommunityIcons name="cash-check" size={24} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.creditLabel}>Credited to Artisan Balance</Text>
                <Text style={styles.creditAmount}>₹40,000</Text>
              </View>
            </View>

            <View style={styles.upiPayoutBadge}>
              <View style={styles.greenPulseDot} />
              <Text style={styles.upiPayoutText}>UPI Payout</Text>
            </View>
          </View>

          <View style={styles.settlementBox}>
            <View style={styles.settlementTitleRow}>
              <Text style={styles.settlementTitle}>Added to your earnings</Text>
              <MaterialCommunityIcons name="check-circle" size={18} color={COLORS.secondary} />
            </View>
            <Text style={styles.settlementDesc}>
              UPI settlement initiated to State Bank account ending in{' '}
              <Text style={styles.boldText}>4192</Text>.
            </Text>
            <View style={styles.timelineNotice}>
              <MaterialCommunityIcons name="clock-outline" size={16} color={COLORS.secondary} />
              <Text style={styles.timelineNoticeText}>
                Transfer to Bank via UPI within 24h
              </Text>
            </View>
          </View>
        </View>

        {/* Completed Journey Bento Timeline */}
        <View style={styles.journeyCard}>
          <View style={styles.journeyHeader}>
            <Text style={styles.journeyTitle}>Fulfillment Journey</Text>
            <Text style={styles.journeyBadge}>5 of 5 steps completed</Text>
          </View>

          <View style={styles.stepperContainer}>
            {[
              {
                title: 'Order Received',
                date: '12 Oct',
                desc: 'Purchase approved & verified by CraftConnect',
              },
              {
                title: 'Preparing & Weaving',
                date: '14 Oct',
                desc: '50 cane units handcrafted & quality inspected',
              },
              {
                title: 'Packing & QR Verification',
                date: '16 Oct',
                desc: 'Biodegradable wrap & master authenticity seal',
              },
              {
                title: 'Shipped via Delhivery',
                date: '18 Oct',
                desc: 'Carrier dispatch from Dharwad distribution hub',
              },
              {
                title: 'Doorstep Delivery',
                date: '20 Oct',
                desc: 'Buyer delivery confirmed and signature verified',
              },
            ].map((step, idx) => (
              <View key={`step-${idx}`} style={styles.stepRow}>
                <View style={styles.stepIndicatorCol}>
                  <View style={styles.stepDoneCircle}>
                    <MaterialCommunityIcons name="check" size={12} color="#FFFFFF" />
                  </View>
                  {idx < 4 && <View style={styles.stepConnectingBar} />}
                </View>
                <View style={styles.stepContentCol}>
                  <View style={styles.stepTitleRow}>
                    <Text style={styles.stepTitleText}>{step.title}</Text>
                    <Text style={styles.stepDateText}>{step.date}</Text>
                  </View>
                  <Text style={styles.stepDescText}>{step.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Action CTAs */}
        <View style={styles.actionsContainer}>
          <Pressable
            style={({ pressed }) => [styles.viewPayoutBtn, pressed && styles.pressedScale]}
            onPress={() => router.push('/orders' as any)}
          >
            <MaterialCommunityIcons name="wallet-outline" size={20} color="#FFFFFF" />
            <Text style={styles.viewPayoutText}>
              View All Orders (ऑर्डर्सवर परत जा)
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressedState]}
            onPress={() => router.push('/home' as any)}
          >
            <MaterialCommunityIcons name="home-outline" size={20} color={COLORS.text} />
            <Text style={styles.backBtnText}>Return to Dashboard (मुख्यपृष्ठ)</Text>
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
    paddingTop: 14,
    paddingBottom: 40,
    gap: 14,
  },
  celebrationCard: {
    position: 'relative',
    backgroundColor: '#FFF1EA',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
    overflow: 'hidden',
    gap: 14,
  },
  ambientGlowTopRight: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(190, 232, 220, 0.4)',
  },
  ambientGlowBottomLeft: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(252, 227, 214, 0.6)',
  },
  celebrationHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  audioListenBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F6DED1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  craftHighlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  thumbWrap: {
    position: 'relative',
    width: 74,
    height: 74,
    borderRadius: 14,
    overflow: 'hidden',
  },
  craftThumb: {
    width: '100%',
    height: '100%',
  },
  checkMiniPill: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  craftMeta: {
    flex: 1,
    gap: 2,
  },
  fulfilledTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.secondary,
    letterSpacing: 0.6,
  },
  craftTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  craftMetaSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  batchSizeText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DEC0B7',
  },
  totalPriceText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  buyerCredentialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 14,
  },
  storeIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyerMeta: {
    flex: 1,
  },
  buyerLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  buyerName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  trustedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trustedText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  earningsCard: {
    backgroundColor: '#FFEADF',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
    gap: 12,
  },
  earningsTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  earningsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  paymentsIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creditLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  creditAmount: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 1,
  },
  upiPayoutBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FCE3D6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  greenPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.secondary,
  },
  upiPayoutText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  settlementBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  settlementTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settlementTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  settlementDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  boldText: {
    color: COLORS.text,
    fontWeight: '700',
  },
  timelineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  timelineNoticeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  journeyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
    gap: 14,
  },
  journeyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  journeyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  journeyBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  stepperContainer: {
    gap: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepIndicatorCol: {
    alignItems: 'center',
    width: 22,
  },
  stepDoneCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepConnectingBar: {
    width: 2,
    height: 24,
    backgroundColor: '#BEE8DC',
    marginTop: 2,
  },
  stepContentCol: {
    flex: 1,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepTitleText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  stepDateText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  stepDescText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  actionsContainer: {
    gap: 10,
    marginTop: 6,
  },
  viewPayoutBtn: {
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
  viewPayoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  backBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFEADF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  backBtnText: {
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

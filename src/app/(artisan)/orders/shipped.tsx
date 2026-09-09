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

export default function OrderShippedScreen() {
  const router = useRouter();
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const handleConfirmDelivery = () => {
    router.push('/orders/completed' as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Order Fulfillment"
        subtitle="पायरी ३: पार्सल मार्गावर आहे"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Audio Banner / Readout Feature */}
        <View style={styles.spokenUpdateBanner}>
          <View style={styles.spokenUpdateLeft}>
            <View style={styles.spokenSpeakerCircle}>
              <MaterialCommunityIcons name="volume-high" size={20} color={COLORS.primary} />
            </View>
            <View style={styles.spokenTextWrap}>
              <Text style={styles.spokenTitle}>Spoken Update</Text>
              <Text style={styles.spokenSub}>Savitri Tai, hear shipping details</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.sunheinBtn,
              isAudioPlaying && styles.sunheinBtnActive,
              pressed && styles.pressedState,
            ]}
            onPress={() => setIsAudioPlaying(!isAudioPlaying)}
          >
            <MaterialCommunityIcons
              name={isAudioPlaying ? 'pause' : 'play'}
              size={18}
              color={COLORS.primary}
            />
            <Text style={styles.sunheinText}>
              {isAudioPlaying ? 'Playing' : 'Sunhein'}
            </Text>
          </Pressable>
        </View>

        {/* Status Headline & Badge Module */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeaderRow}>
            <View>
              <Text style={styles.consignmentLabel}>CONSIGNMENT STATUS</Text>
              <Text style={styles.packageOnWayTitle}>Package on its way</Text>
            </View>
            <View style={styles.shippedPill}>
              <MaterialCommunityIcons name="truck-delivery" size={16} color={COLORS.secondary} />
              <Text style={styles.shippedPillText}>✓ Shipped</Text>
            </View>
          </View>

          {/* Craft Item Highlight */}
          <View style={styles.craftHighlightBox}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=400&auto=format&fit=crop',
              }}
              style={styles.craftHighlightThumb}
            />
            <View style={styles.craftHighlightMeta}>
              <View style={styles.batchTagRow}>
                <Text style={styles.orderIdTag}>Order #KA-1048</Text>
                <View style={styles.dotSeparator} />
                <Text style={styles.batchTypeText}>Bulk Batch</Text>
              </View>
              <Text style={styles.craftHighlightTitle}>Handwoven Bamboo Basket</Text>
              <View style={styles.quantityPriceHighlightRow}>
                <Text style={styles.quantityHighlightText}>50 units</Text>
                <Text style={styles.priceHighlightText}>₹40,000</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Living Timeline Progress Bento */}
        <View style={styles.timelineCard}>
          <View style={styles.timelineCardHeader}>
            <View style={styles.timelineTitleRow}>
              <MaterialCommunityIcons name="timeline-clock-outline" size={20} color={COLORS.secondary} />
              <Text style={styles.timelineCardTitle}>Journey Milestones</Text>
            </View>
            <Text style={styles.timelineStepBadge}>Step 3 of 4</Text>
          </View>

          <View style={styles.milestonesList}>
            {/* Stage 1: Done */}
            <View style={styles.milestoneItem}>
              <View style={styles.milestoneNodeCircleDone}>
                <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
              </View>
              <View style={styles.milestoneContent}>
                <Text style={styles.milestoneTitle}>Order Received</Text>
                <Text style={styles.milestoneDesc}>
                  Confirmed &amp; advance processed • 18 Sep
                </Text>
              </View>
            </View>

            <View style={styles.verticalConnector} />

            {/* Stage 2: Done */}
            <View style={styles.milestoneItem}>
              <View style={styles.milestoneNodeCircleDone}>
                <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
              </View>
              <View style={styles.milestoneContent}>
                <Text style={styles.milestoneTitle}>Preparing &amp; Quality Check</Text>
                <Text style={styles.milestoneDesc}>
                  50 baskets inspected, packed in eco-jute wrap
                </Text>
              </View>
            </View>

            <View style={styles.verticalConnector} />

            {/* Stage 3: Active (Shipped) */}
            <View style={styles.milestoneItem}>
              <View style={styles.milestoneNodeCircleActive}>
                <MaterialCommunityIcons name="truck-delivery" size={14} color="#FFFFFF" />
              </View>
              <View style={styles.milestoneContentActiveBox}>
                <View style={styles.activeShippedHeader}>
                  <Text style={styles.activeShippedTitle}>Shipped &amp; En Route</Text>
                  <View style={styles.activeShippedPill}>
                    <Text style={styles.activeShippedPillText}>Active</Text>
                  </View>
                </View>
                <Text style={styles.activeShippedSub}>
                  Dispatched from Dharwad Hub via Delhivery
                </Text>
              </View>
            </View>

            <View style={styles.verticalConnector} />

            {/* Stage 4: Upcoming */}
            <View style={[styles.milestoneItem, styles.milestoneOpacityFaded]}>
              <View style={styles.milestoneNodeCircleUpcoming}>
                <View style={styles.upcomingDot} />
              </View>
              <View style={styles.milestoneContent}>
                <Text style={styles.milestoneTitle}>Delivered</Text>
                <Text style={styles.milestoneDesc}>Destination doorstep verification</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Delivery & Dispatch Bento Card */}
        <View style={styles.dispatchCard}>
          <View style={styles.dispatchDateRow}>
            <View style={styles.calendarIconWrap}>
              <MaterialCommunityIcons name="calendar-check" size={20} color={COLORS.primary} />
            </View>
            <View>
              <Text style={styles.estimatedDeliveryLabel}>Estimated Delivery</Text>
              <Text style={styles.estimatedDeliveryValue}>Wednesday, 25 September</Text>
            </View>
          </View>

          {/* Carrier Details */}
          <View style={styles.carrierBox}>
            <MaterialCommunityIcons name="truck-outline" size={22} color={COLORS.secondary} />
            <View style={styles.carrierMeta}>
              <Text style={styles.carrierName}>Delhivery Express Freight</Text>
              <Text style={styles.trackingIdText}>Tracking: #MH-882194 • Out for delivery</Text>
            </View>
            <Pressable
              style={styles.carrierTrackBtn}
              onPress={() => Alert.alert('Live Tracking', 'Package is currently moving between Pune and Mumbai distribution centers.')}
            >
              <Text style={styles.carrierTrackBtnText}>Track</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Dock */}
      <View style={styles.bottomDock}>
        <Pressable
          style={({ pressed }) => [styles.confirmDeliveryBtn, pressed && styles.pressedScale]}
          onPress={handleConfirmDelivery}
        >
          <MaterialCommunityIcons name="check-circle" size={22} color="#FFFFFF" />
          <Text style={styles.confirmDeliveryText}>
            Confirm Delivery &amp; Complete (वितरण पूर्ण झाले)
          </Text>
          <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>
      </View>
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
    paddingBottom: 110,
    gap: 14,
  },
  spokenUpdateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FCE3D6',
    padding: 14,
    borderRadius: 18,
  },
  spokenUpdateLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  spokenSpeakerCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spokenTextWrap: {
    flex: 1,
  },
  spokenTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  spokenSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  sunheinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  sunheinBtnActive: {
    backgroundColor: '#BEE8DC',
  },
  sunheinText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statusCard: {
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
  statusHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  consignmentLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.6,
  },
  packageOnWayTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
    marginTop: 2,
  },
  shippedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  shippedPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  craftHighlightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF1EA',
    padding: 12,
    borderRadius: 16,
  },
  craftHighlightThumb: {
    width: 68,
    height: 68,
    borderRadius: 12,
  },
  craftHighlightMeta: {
    flex: 1,
    gap: 2,
  },
  batchTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  orderIdTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#DEC0B7',
  },
  batchTypeText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  craftHighlightTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  quantityPriceHighlightRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  quantityHighlightText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  priceHighlightText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  timelineCard: {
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
  timelineCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timelineTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timelineCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  timelineStepBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  milestonesList: {
    paddingLeft: 4,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  milestoneNodeCircleDone: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  milestoneNodeCircleActive: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    borderWidth: 3,
    borderColor: '#FFEDE4',
  },
  milestoneNodeCircleUpcoming: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FCE3D6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  upcomingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8A726A',
  },
  verticalConnector: {
    width: 2,
    height: 20,
    backgroundColor: '#BEE8DC',
    marginLeft: 11,
    marginVertical: 3,
  },
  milestoneContent: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  milestoneDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  milestoneContentActiveBox: {
    flex: 1,
    backgroundColor: '#FFF1EA',
    padding: 10,
    borderRadius: 12,
  },
  activeShippedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activeShippedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  activeShippedPill: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  activeShippedPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  activeShippedSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  milestoneOpacityFaded: {
    opacity: 0.5,
  },
  dispatchCard: {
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
  dispatchDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  calendarIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  estimatedDeliveryLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  estimatedDeliveryValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  carrierBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF8F5',
    padding: 12,
    borderRadius: 14,
  },
  carrierMeta: {
    flex: 1,
  },
  carrierName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  trackingIdText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  carrierTrackBtn: {
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  carrierTrackBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  bottomDock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.select({ ios: 28, default: 16 }),
    borderTopWidth: 1,
    borderTopColor: 'rgba(222, 192, 183, 0.4)',
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 8,
  },
  confirmDeliveryBtn: {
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
  confirmDeliveryText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
  pressedState: {
    opacity: 0.7,
  },
});

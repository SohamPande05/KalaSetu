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
  Linking,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader, StatusBadge } from '@/components/ui';

export default function OrderDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);

  const handleStartPreparing = () => {
    router.push('/orders/prepare' as any);
  };

  const handleOpenWhatsApp = () => {
    Linking.openURL('https://wa.me/919820192834?text=Namaste!%20Regarding%20Order%20%23KA-1048');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Top Header */}
      <DetailHeader
        title="Order Fulfillment"
        subtitle="ऑर्डर व्यवस्थापन"
        rightAction={
          <Pressable
            style={({ pressed }) => [
              styles.voiceHeaderBtn,
              isVoicePlaying && styles.voiceHeaderBtnActive,
              pressed && styles.pressedState,
            ]}
            onPress={() => setIsVoicePlaying(!isVoicePlaying)}
          >
            <MaterialCommunityIcons
              name="account-voice"
              size={22}
              color={COLORS.primary}
            />
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Meta Banner: Status & Order Identity */}
        <View style={styles.metaBanner}>
          <View style={styles.orderIdGroup}>
            <View style={styles.orderIdBadge}>
              <Text style={styles.orderIdText}>#KA-1048</Text>
            </View>
            <Pressable
              style={styles.speakerBtn}
              onPress={() => setIsVoicePlaying(!isVoicePlaying)}
            >
              <MaterialCommunityIcons
                name={isVoicePlaying ? 'volume-off' : 'volume-high'}
                size={20}
                color={COLORS.primary}
              />
            </Pressable>
          </View>

          <StatusBadge status="new" variant="order" label="NEW ORDER" />
        </View>

        {/* Regional Audio Translation Pill */}
        <View style={styles.regionalAudioPill}>
          <View style={styles.regionalAudioLeft}>
            <View style={styles.audioIconCircle}>
              <MaterialCommunityIcons name="account-voice" size={18} color="#FFFFFF" />
            </View>
            <Text style={styles.regionalAudioText} numberOfLines={1}>
              बोलकर सुनें: <Text style={styles.boldAudioText}>50 बाँस की टोकरियों का नया ऑर्डर</Text>
            </Text>
          </View>
          <Text style={styles.languageBadgeText}>HINDI / हिन्दी</Text>
        </View>

        {/* Progress Tracker Bento Module */}
        <View style={styles.trackerCard}>
          <View style={styles.trackerHeader}>
            <Text style={styles.trackerTitle}>Progress Tracker</Text>
            <Text style={styles.trackerStage}>Stage 1 of 4</Text>
          </View>

          {/* Stepper horizontal line */}
          <View style={styles.timelineRow}>
            <View style={styles.timelineBackgroundBar} />

            {/* Step 1: Received (Active) */}
            <View style={styles.stepCol}>
              <View style={styles.stepActiveCircle}>
                <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />
              </View>
              <Text style={styles.stepTextActive}>Received</Text>
            </View>

            {/* Step 2: Preparing */}
            <View style={styles.stepCol}>
              <View style={styles.stepInactiveCircle}>
                <View style={styles.inactiveDot} />
              </View>
              <Text style={styles.stepTextInactive}>Preparing</Text>
            </View>

            {/* Step 3: Shipped */}
            <View style={styles.stepCol}>
              <View style={styles.stepInactiveCircle}>
                <View style={styles.inactiveDot} />
              </View>
              <Text style={styles.stepTextInactive}>Shipped</Text>
            </View>

            {/* Step 4: Completed */}
            <View style={styles.stepCol}>
              <View style={styles.stepInactiveCircle}>
                <View style={styles.inactiveDot} />
              </View>
              <Text style={styles.stepTextInactive}>Completed</Text>
            </View>
          </View>
        </View>

        {/* Order Items Detail Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>Craft Item Summary</Text>
            <View style={styles.bulkTag}>
              <Text style={styles.bulkTagText}>B2B Bulk</Text>
            </View>
          </View>

          <View style={styles.productRow}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=400&auto=format&fit=crop',
              }}
              style={styles.craftThumb}
            />
            <View style={styles.craftMeta}>
              <View style={styles.verifiedKalaTag}>
                <Text style={styles.verifiedKalaText}>Verified by KalaSetu AI</Text>
              </View>
              <Text style={styles.craftTitle}>Handwoven Bamboo Basket</Text>
              <Text style={styles.craftSub}>Natural Golden Cane • Medium (14")</Text>
            </View>
          </View>

          {/* Pricing Calculations Bento Strip */}
          <View style={styles.calculationBox}>
            <View style={styles.calcRow}>
              <Text style={styles.calcLabel}>Quantity Ordered</Text>
              <Text style={styles.calcValueBold}>50 pieces</Text>
            </View>
            <View style={styles.calcRow}>
              <Text style={styles.calcLabel}>Rate per Unit</Text>
              <Text style={styles.calcValue}>₹800</Text>
            </View>
            <View style={styles.calcRow}>
              <Text style={styles.calcLabel}>Subtotal</Text>
              <Text style={styles.calcValue}>₹40,000</Text>
            </View>
            <View style={styles.calcRow}>
              <Text style={styles.calcLabel}>Logistics &amp; Handling</Text>
              <Text style={styles.calcValueGreen}>Local Freight Arranged</Text>
            </View>

            <View style={styles.calcDivider} />

            <View style={styles.totalPayoutRow}>
              <View>
                <Text style={styles.totalPayoutLabel}>Total Payout</Text>
                <Text style={styles.escrowNotice}>Direct bank escrow secured</Text>
              </View>
              <Text style={styles.totalPayoutAmount}>₹40,000</Text>
            </View>
          </View>
        </View>

        {/* Buyer Profile Card */}
        <View style={styles.buyerCard}>
          <View style={styles.buyerHeader}>
            <Text style={styles.buyerCardTitle}>Buyer Profile</Text>
            <View style={styles.verifiedBuyerBadge}>
              <MaterialCommunityIcons name="check-decagram" size={16} color={COLORS.secondary} />
              <Text style={styles.verifiedBuyerText}>Verified Retailer</Text>
            </View>
          </View>

          <View style={styles.buyerProfileRow}>
            <View style={styles.buyerAvatarCircle}>
              <Text style={styles.buyerAvatarInitial}>C</Text>
            </View>
            <View style={styles.buyerProfileMeta}>
              <Text style={styles.buyerStoreName}>CraftConnect Store</Text>
              <Text style={styles.buyerCity}>Mumbai, Maharashtra • 14 past orders</Text>
            </View>
          </View>

          <View style={styles.buyerContactActions}>
            <Pressable
              style={({ pressed }) => [styles.whatsappBtn, pressed && styles.pressedState]}
              onPress={handleOpenWhatsApp}
            >
              <MaterialCommunityIcons name="whatsapp" size={20} color="#25D366" />
              <Text style={styles.whatsappBtnText}>Message on WhatsApp</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.callBtn, pressed && styles.pressedState]}
              onPress={() => Linking.openURL('tel:+919820192834')}
            >
              <MaterialCommunityIcons name="phone" size={18} color={COLORS.text} />
              <Text style={styles.callBtnText}>Call Buyer</Text>
            </Pressable>
          </View>
        </View>

        {/* Delivery Destination & Timeline */}
        <View style={styles.deliveryCard}>
          <View style={styles.deliveryRow}>
            <View style={styles.deliveryIconWrap}>
              <MaterialCommunityIcons name="calendar-clock" size={22} color={COLORS.primary} />
            </View>
            <View style={styles.deliveryTextWrap}>
              <Text style={styles.deliveryLabel}>Expected Delivery Date</Text>
              <Text style={styles.deliveryValue}>Wednesday, 25 September (5 days window)</Text>
            </View>
          </View>

          <View style={styles.deliveryRow}>
            <View style={styles.deliveryIconWrap}>
              <MaterialCommunityIcons name="map-marker-radius" size={22} color={COLORS.secondary} />
            </View>
            <View style={styles.deliveryTextWrap}>
              <Text style={styles.deliveryLabel}>Delivery Address</Text>
              <Text style={styles.deliveryValue}>
                CraftConnect Warehouse 4B, Lower Parel, Mumbai, MH - 400013
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Dock */}
      <View style={styles.bottomDock}>
        <Pressable
          style={({ pressed }) => [styles.startPreparingBtn, pressed && styles.pressedScale]}
          onPress={handleStartPreparing}
        >
          <MaterialCommunityIcons name="hand-saw" size={22} color="#FFFFFF" />
          <Text style={styles.startPreparingText}>
            Start Preparing Order (तयारी सुरू करा)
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
  voiceHeaderBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FCE3D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceHeaderBtnActive: {
    backgroundColor: '#BEE8DC',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 110,
    gap: 14,
  },
  metaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderIdGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderIdBadge: {
    backgroundColor: '#FCE3D6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  orderIdText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  speakerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  regionalAudioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF1EA',
    padding: 10,
    borderRadius: 14,
  },
  regionalAudioLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 6,
  },
  audioIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regionalAudioText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
  },
  boldAudioText: {
    color: COLORS.text,
    fontWeight: '700',
  },
  languageBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  trackerCard: {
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
  trackerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trackerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  trackerStage: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  timelineRow: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  timelineBackgroundBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    top: 19,
    height: 3,
    backgroundColor: '#FCE3D6',
    zIndex: 0,
  },
  stepCol: {
    alignItems: 'center',
    gap: 6,
    zIndex: 1,
  },
  stepActiveCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFEDE4',
  },
  stepInactiveCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FCE3D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inactiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DEC0B7',
  },
  stepTextActive: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  stepTextInactive: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  summaryCard: {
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
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  bulkTag: {
    backgroundColor: '#FFEADF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bulkTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  craftThumb: {
    width: 78,
    height: 78,
    borderRadius: 14,
  },
  craftMeta: {
    flex: 1,
    gap: 2,
  },
  verifiedKalaTag: {
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  verifiedKalaText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  craftTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  craftSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  calculationBox: {
    backgroundColor: '#FFF1EA',
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  calcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  calcLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  calcValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  calcValueBold: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  calcValueGreen: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  calcDivider: {
    height: 1,
    backgroundColor: '#FCE3D6',
    marginVertical: 4,
  },
  totalPayoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  totalPayoutLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  escrowNotice: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  totalPayoutAmount: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
  },
  buyerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
    gap: 12,
  },
  buyerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buyerCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  verifiedBuyerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  verifiedBuyerText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  buyerProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  buyerAvatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyerAvatarInitial: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buyerProfileMeta: {
    flex: 1,
  },
  buyerStoreName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  buyerCity: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  buyerContactActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  whatsappBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8F5E9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  whatsappBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1B5E20',
  },
  callBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFEADF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  callBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  deliveryCard: {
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
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  deliveryIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF1EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  deliveryTextWrap: {
    flex: 1,
  },
  deliveryLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  deliveryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
    lineHeight: 20,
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
  startPreparingBtn: {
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
  startPreparingText: {
    fontSize: 16,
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

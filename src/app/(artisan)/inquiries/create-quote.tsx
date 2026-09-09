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
  TextInput,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';

export default function CreateQuoteScreen() {
  const router = useRouter();

  // Quote State
  const [quantity, setQuantity] = useState(50);
  const [unitPrice, setUnitPrice] = useState(750);
  const [craftingDays, setCraftingDays] = useState(12);
  const [customizationNotes, setCustomizationNotes] = useState(
    'Natural cane with braided jute handles. Zero synthetic polish, natural beeswax finish.'
  );

  const totalAmount = quantity * unitPrice;

  const handleSendQuote = () => {
    router.push('/inquiries/quote-sent' as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Create Quote"
        subtitle="घाऊक कोटेशन तयार करा"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Target Buyer Banner */}
        <View style={styles.targetBuyerCard}>
          <View style={styles.targetBuyerLeft}>
            <View style={styles.targetAvatar}>
              <Text style={styles.targetAvatarText}>P</Text>
            </View>
            <View>
              <Text style={styles.targetName}>Pooja Sharma • CraftConnect</Text>
              <Text style={styles.targetSub}>Custom Bulk Request • Handwoven Bamboo Basket</Text>
            </View>
          </View>
        </View>

        {/* Attached Voice Note Pill */}
        <View style={styles.attachedVoicePill}>
          <View style={styles.attachedVoiceLeft}>
            <MaterialCommunityIcons name="microphone" size={18} color={COLORS.primary} />
            <Text style={styles.attachedVoiceText}>Voice Note Attached (0:22)</Text>
          </View>
          <Text style={styles.voiceLangTag}>मराठी (Marathi)</Text>
        </View>

        {/* Configuration Bento Cards */}

        {/* 1. Quantity Configuration */}
        <View style={styles.configCard}>
          <View style={styles.configHeader}>
            <View style={styles.configTitleRow}>
              <MaterialCommunityIcons name="package-variant" size={18} color={COLORS.primary} />
              <Text style={styles.configTitle}>1. Order Quantity (संख्या)</Text>
            </View>
            <Text style={styles.configHighlightText}>{quantity} pieces</Text>
          </View>

          <View style={styles.stepperControlRow}>
            <Pressable
              style={styles.stepperBtn}
              onPress={() => setQuantity((prev) => Math.max(5, prev - 5))}
            >
              <MaterialCommunityIcons name="minus" size={20} color={COLORS.text} />
            </Pressable>

            <View style={styles.stepperCenter}>
              <Text style={styles.stepperMainValue}>{quantity}</Text>
              <Text style={styles.stepperUnitLabel}>Units</Text>
            </View>

            <Pressable
              style={styles.stepperBtn}
              onPress={() => setQuantity((prev) => prev + 5)}
            >
              <MaterialCommunityIcons name="plus" size={20} color={COLORS.text} />
            </Pressable>
          </View>
        </View>

        {/* 2. Custom Unit Price */}
        <View style={styles.configCard}>
          <View style={styles.configHeader}>
            <View style={styles.configTitleRow}>
              <MaterialCommunityIcons name="currency-inr" size={18} color={COLORS.primary} />
              <Text style={styles.configTitle}>2. Bulk Unit Price (प्रति नग दर)</Text>
            </View>
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>₹100 Off Retail</Text>
            </View>
          </View>

          <View style={styles.stepperControlRow}>
            <Pressable
              style={styles.stepperBtn}
              onPress={() => setUnitPrice((prev) => Math.max(500, prev - 25))}
            >
              <MaterialCommunityIcons name="minus" size={20} color={COLORS.text} />
            </Pressable>

            <View style={styles.stepperCenter}>
              <Text style={styles.stepperMainValue}>₹{unitPrice}</Text>
              <Text style={styles.stepperUnitLabel}>Standard: ₹850</Text>
            </View>

            <Pressable
              style={styles.stepperBtn}
              onPress={() => setUnitPrice((prev) => prev + 25)}
            >
              <MaterialCommunityIcons name="plus" size={20} color={COLORS.text} />
            </Pressable>
          </View>
        </View>

        {/* 3. Crafting Timeline */}
        <View style={styles.configCard}>
          <View style={styles.configHeader}>
            <View style={styles.configTitleRow}>
              <MaterialCommunityIcons name="calendar-clock" size={18} color={COLORS.secondary} />
              <Text style={styles.configTitle}>3. Handcrafting Window (वेळ)</Text>
            </View>
            <Text style={styles.timelineValueText}>{craftingDays} Days</Text>
          </View>

          <View style={styles.stepperControlRow}>
            <Pressable
              style={styles.stepperBtn}
              onPress={() => setCraftingDays((prev) => Math.max(3, prev - 1))}
            >
              <MaterialCommunityIcons name="minus" size={20} color={COLORS.text} />
            </Pressable>

            <View style={styles.stepperCenter}>
              <Text style={styles.stepperMainValue}>{craftingDays} Days</Text>
              <Text style={styles.stepperUnitLabel}>Including weave &amp; dry</Text>
            </View>

            <Pressable
              style={styles.stepperBtn}
              onPress={() => setCraftingDays((prev) => prev + 1)}
            >
              <MaterialCommunityIcons name="plus" size={20} color={COLORS.text} />
            </Pressable>
          </View>
        </View>

        {/* 4. Customization & Craft Details */}
        <View style={styles.configCard}>
          <Text style={styles.configTitle}>4. Customization Specifications (तपशील)</Text>
          <TextInput
            style={styles.notesInput}
            value={customizationNotes}
            onChangeText={setCustomizationNotes}
            multiline
          />
        </View>

        {/* Total Financial Summary Bento */}
        <View style={styles.totalSummaryCard}>
          <View style={styles.summaryTopRow}>
            <Text style={styles.summaryTitle}>Total Quotation Value</Text>
            <View style={styles.escrowSecuredPill}>
              <MaterialCommunityIcons name="check-circle" size={14} color={COLORS.secondary} />
              <Text style={styles.escrowSecuredText}>Escrow Guaranteed</Text>
            </View>
          </View>

          <View style={styles.amountDisplayRow}>
            <Text style={styles.totalAmountValue}>₹{totalAmount.toLocaleString('en-IN')}</Text>
            <Text style={styles.totalCalculationBreakdown}>
              {quantity} pcs × ₹{unitPrice}
            </Text>
          </View>

          <Text style={styles.escrowNotice}>
            Funds will be deposited into KalaSetu bank escrow by the buyer upon accepting this quote.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Dock */}
      <View style={styles.bottomDock}>
        <Pressable
          style={({ pressed }) => [styles.sendQuoteBtn, pressed && styles.pressedScale]}
          onPress={handleSendQuote}
        >
          <MaterialCommunityIcons name="send" size={22} color="#FFFFFF" />
          <Text style={styles.sendQuoteBtnText}>
            Send Quotation to Buyer (कोटेशन पाठवा)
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
  targetBuyerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  targetBuyerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  targetAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#C1EBDF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetAvatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  targetName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  targetSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  attachedVoicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF1EA',
    padding: 10,
    borderRadius: 14,
  },
  attachedVoiceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  attachedVoiceText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  voiceLangTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  configCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    gap: 10,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  configHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  configTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  configTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  configHighlightText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  discountBadge: {
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  discountBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  timelineValueText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  stepperControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF8F5',
    padding: 8,
    borderRadius: 16,
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperCenter: {
    alignItems: 'center',
  },
  stepperMainValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  stepperUnitLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  notesInput: {
    backgroundColor: '#FFF8F5',
    borderWidth: 1,
    borderColor: '#DEC0B7',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: COLORS.text,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  totalSummaryCard: {
    backgroundColor: '#FFEADF',
    borderRadius: 20,
    padding: 18,
    gap: 10,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  escrowSecuredPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  escrowSecuredText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  amountDisplayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  totalAmountValue: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
  },
  totalCalculationBreakdown: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  escrowNotice: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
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
  sendQuoteBtn: {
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
  sendQuoteBtnText: {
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

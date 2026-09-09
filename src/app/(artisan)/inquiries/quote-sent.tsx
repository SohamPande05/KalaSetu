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
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';

export default function QuoteSentScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Quote Dispatched"
        subtitle="कोटेशन पाठवले गेले"
        leftIconName="close"
        onBack={() => router.push('/messages' as any)}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Celebratory Top Visual */}
        <View style={styles.celebrationCenter}>
          <View style={styles.ambientCelebrationGlow} />

          <View style={styles.botanicalCircle}>
            <View style={styles.terracottaCore}>
              <MaterialCommunityIcons name="check-all" size={36} color="#FFFFFF" />
            </View>
          </View>

          <Text style={styles.headlineTitle}>Quotation Sent Successfully!</Text>
          <Text style={styles.headlineMarathi}>कोटेशन यशस्वीरीत्या पाठवले गेले!</Text>
          <Text style={styles.headlineSub}>
            Pooja Sharma has been notified via KalaSetu and WhatsApp.
          </Text>
        </View>

        {/* Quote Summary Card */}
        <View style={styles.quoteSummaryCard}>
          <View style={styles.quoteSummaryHeader}>
            <Text style={styles.summaryCardTitle}>Quotation Summary</Text>
            <View style={styles.quoteIdBadge}>
              <Text style={styles.quoteIdText}>#QT-4029</Text>
            </View>
          </View>

          <View style={styles.recipientRow}>
            <View style={styles.recipientIconCircle}>
              <MaterialCommunityIcons name="storefront" size={18} color={COLORS.primary} />
            </View>
            <View>
              <Text style={styles.recipientName}>Pooja Sharma (CraftConnect)</Text>
              <Text style={styles.recipientLocation}>Pune, Maharashtra</Text>
            </View>
          </View>

          <View style={styles.itemDetailsBox}>
            <View style={styles.itemDetailRow}>
              <Text style={styles.itemDetailLabel}>Product</Text>
              <Text style={styles.itemDetailValue}>Handwoven Bamboo Basket</Text>
            </View>
            <View style={styles.itemDetailRow}>
              <Text style={styles.itemDetailLabel}>Quantity &amp; Rate</Text>
              <Text style={styles.itemDetailValue}>50 units @ ₹750/unit</Text>
            </View>
            <View style={styles.itemDetailRow}>
              <Text style={styles.itemDetailLabel}>Crafting Window</Text>
              <Text style={styles.itemDetailValue}>12 Days</Text>
            </View>
            <View style={styles.itemDetailRow}>
              <Text style={styles.itemDetailLabel}>Voice Note</Text>
              <Text style={styles.itemDetailValueGreen}>Attached (Marathi 0:22)</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Value</Text>
              <Text style={styles.totalValue}>₹37,500</Text>
            </View>
          </View>
        </View>

        {/* Notification & Next Steps Card */}
        <View style={styles.nextStepsCard}>
          <View style={styles.nextStepsIconWrap}>
            <MaterialCommunityIcons name="shield-check" size={22} color={COLORS.secondary} />
          </View>
          <View style={styles.nextStepsContent}>
            <Text style={styles.nextStepsTitle}>What happens next?</Text>
            <Text style={styles.nextStepsDesc}>
              When Pooja accepts this quote, the buyer will deposit{' '}
              <Text style={styles.boldText}>₹37,500 into secure escrow</Text>. You will receive an instant notification to begin crafting.
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <Pressable
            style={({ pressed }) => [styles.viewInquiriesBtn, pressed && styles.pressedScale]}
            onPress={() => router.push('/messages' as any)}
          >
            <MaterialCommunityIcons name="chat-outline" size={20} color="#FFFFFF" />
            <Text style={styles.viewInquiriesBtnText}>
              View All Inquiries (चौकशा पहा)
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.homeBtn, pressed && styles.pressedState]}
            onPress={() => router.push('/home' as any)}
          >
            <MaterialCommunityIcons name="home-outline" size={20} color={COLORS.text} />
            <Text style={styles.homeBtnText}>Return to Dashboard (मुख्यपृष्ठ)</Text>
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
    paddingTop: 16,
    paddingBottom: 40,
    gap: 16,
  },
  celebrationCenter: {
    position: 'relative',
    alignItems: 'center',
    textAlign: 'center',
    paddingTop: 8,
  },
  ambientCelebrationGlow: {
    position: 'absolute',
    top: 0,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(252, 227, 214, 0.6)',
    zIndex: -1,
  },
  botanicalCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#C1EBDF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 4,
    marginBottom: 14,
  },
  terracottaCore: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headlineTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
    textAlign: 'center',
  },
  headlineMarathi: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 2,
  },
  headlineSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 290,
    marginTop: 4,
    lineHeight: 18,
  },
  quoteSummaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    gap: 12,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  quoteSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  quoteIdBadge: {
    backgroundColor: '#FCE3D6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  quoteIdText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  recipientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF8F5',
    padding: 10,
    borderRadius: 12,
  },
  recipientIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipientName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  recipientLocation: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  itemDetailsBox: {
    backgroundColor: '#FFF1EA',
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  itemDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemDetailLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  itemDetailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  itemDetailValueGreen: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: '#FCE3D6',
    marginVertical: 2,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
  },
  nextStepsCard: {
    backgroundColor: '#BEE8DC',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  nextStepsIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  nextStepsContent: {
    flex: 1,
  },
  nextStepsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
    marginBottom: 2,
  },
  nextStepsDesc: {
    fontSize: 12,
    color: '#274E45',
    lineHeight: 18,
  },
  boldText: {
    fontWeight: '700',
  },
  actionsContainer: {
    gap: 10,
    marginTop: 6,
  },
  viewInquiriesBtn: {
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
  viewInquiriesBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  homeBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFEADF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  homeBtnText: {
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

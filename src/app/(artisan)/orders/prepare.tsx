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
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader, StatusBadge } from '@/components/ui';

interface CheckItem {
  id: number;
  title: string;
  subtitle: string;
  checked: boolean;
}

export default function OrderPreparationScreen() {
  const router = useRouter();

  const [checklist, setChecklist] = useState<CheckItem[]>([
    {
      id: 1,
      title: '50 Handwoven Pieces',
      subtitle: 'Full weave batch completed & counted',
      checked: true,
    },
    {
      id: 2,
      title: 'Eco-friendly Packaging',
      subtitle: 'Biodegradable wrap & sturdy padding',
      checked: false,
    },
    {
      id: 3,
      title: 'Splinter & Smoothness Check',
      subtitle: 'Zero protruding thorns or rough edges',
      checked: false,
    },
    {
      id: 4,
      title: 'KalaSetu Authenticity QR Tag',
      subtitle: 'Master certificate tag attached to carton',
      checked: false,
    },
  ]);

  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const toggleCheck = (id: number) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const completedCount = checklist.filter((c) => c.checked).length;

  const handleMarkReady = () => {
    router.push('/orders/shipped' as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Order Fulfillment"
        subtitle="पायरी २: पॅकिंग आणि गुणवत्ता तपासणी"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Announcement Banner */}
        <View style={styles.statusAnnouncementBanner}>
          <View style={styles.announcementLeft}>
            <View style={styles.pulsingPrimaryDot} />
            <Text style={styles.announcementText} numberOfLines={1}>
              Order #KA-1048 • CraftConnect Store
            </Text>
          </View>
          <StatusBadge status="preparing" variant="order" label="In Progress" />
        </View>

        {/* Hero Product Overview Bento Card */}
        <View style={styles.heroProductCard}>
          <View style={styles.heroProductRow}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=400&auto=format&fit=crop',
              }}
              style={styles.heroProductThumb}
            />
            <View style={styles.heroProductMeta}>
              <Text style={styles.bulkTag}>BULK ARTISAN ORDER</Text>
              <Text style={styles.heroProductTitle}>Handwoven Bamboo Basket</Text>
              <View style={styles.quantityPriceRow}>
                <Text style={styles.quantityText}>50 pieces</Text>
                <Text style={styles.dotSeparator}>•</Text>
                <Text style={styles.priceText}>₹40,000</Text>
              </View>
            </View>
          </View>

          {/* Audio Guidance Pill */}
          <Pressable
            style={({ pressed }) => [
              styles.audioGuideBtn,
              isAudioPlaying && styles.audioGuideBtnActive,
              pressed && styles.pressedState,
            ]}
            onPress={() => setIsAudioPlaying(!isAudioPlaying)}
          >
            <View style={styles.audioGuideLeft}>
              <View style={styles.audioMicCircle}>
                <MaterialCommunityIcons
                  name={isAudioPlaying ? 'pause' : 'volume-high'}
                  size={18}
                  color="#FFFFFF"
                />
              </View>
              <View>
                <Text style={styles.audioGuideTitle}>Packaging Voice Guide</Text>
                <Text style={styles.audioGuideSub}>
                  {isAudioPlaying
                    ? 'वाजत आहे (Playing audio)...'
                    : 'मराठीमध्ये सूचना ऐका (Tap to listen)'}
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons name="waveform" size={20} color={COLORS.primary} />
          </Pressable>
        </View>

        {/* Visual Craft Stage Timeline */}
        <View style={styles.timelineBentoCard}>
          <View style={styles.timelineHeader}>
            <Text style={styles.timelineTitle}>Order Journey</Text>
            <Text style={styles.timelineStepText}>Step 2 of 4</Text>
          </View>

          <View style={styles.stagesGrid}>
            {/* Step 1: Received */}
            <View style={styles.stageCol}>
              <View style={styles.stageCircleDone}>
                <MaterialCommunityIcons name="check-circle" size={20} color={COLORS.secondary} />
              </View>
              <Text style={styles.stageLabelDone}>Received</Text>
            </View>

            {/* Step 2: Active Preparation */}
            <View style={styles.stageCol}>
              <View style={styles.stageCircleActive}>
                <MaterialCommunityIcons name="hammer-wrench" size={18} color="#FFFFFF" />
              </View>
              <Text style={styles.stageLabelActive}>Preparing</Text>
            </View>

            {/* Step 3: Up Next */}
            <View style={[styles.stageCol, styles.stageOpacityFaded]}>
              <View style={styles.stageCircleUpcoming}>
                <MaterialCommunityIcons name="truck-delivery-outline" size={18} color={COLORS.textSecondary} />
              </View>
              <Text style={styles.stageLabelUpcoming}>Ready</Text>
            </View>

            {/* Step 4: Dispatched */}
            <View style={[styles.stageCol, styles.stageOpacityFaded]}>
              <View style={styles.stageCircleUpcoming}>
                <MaterialCommunityIcons name="check-decagram-outline" size={18} color={COLORS.textSecondary} />
              </View>
              <Text style={styles.stageLabelUpcoming}>Completed</Text>
            </View>
          </View>
        </View>

        {/* Tactile Checklist Section */}
        <View style={styles.checklistSection}>
          <View style={styles.checklistHeader}>
            <Text style={styles.checklistTitle}>Packing &amp; Quality Check</Text>
            <Text style={styles.checklistCounter}>
              {completedCount} of {checklist.length} done
            </Text>
          </View>

          <View style={styles.checklistItems}>
            {checklist.map((item) => {
              return (
                <Pressable
                  key={item.id}
                  style={({ pressed }) => [
                    styles.checkCard,
                    item.checked && styles.checkCardDone,
                    pressed && styles.pressedScale,
                  ]}
                  onPress={() => toggleCheck(item.id)}
                >
                  <View style={styles.checkCardLeft}>
                    <View
                      style={[
                        styles.checkSquare,
                        item.checked && styles.checkSquareDone,
                      ]}
                    >
                      {item.checked && (
                        <MaterialCommunityIcons name="check" size={20} color="#FFFFFF" />
                      )}
                    </View>
                    <View style={styles.checkTextWrap}>
                      <Text
                        style={[
                          styles.checkTitle,
                          item.checked && styles.checkTitleStrike,
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Text style={styles.checkSub}>{item.subtitle}</Text>
                    </View>
                  </View>

                  <MaterialCommunityIcons
                    name={item.checked ? 'check-circle' : 'checkbox-blank-circle-outline'}
                    size={24}
                    color={item.checked ? COLORS.secondary : '#DEC0B7'}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Dock */}
      <View style={styles.bottomDock}>
        <Pressable
          style={({ pressed }) => [
            styles.markReadyBtn,
            completedCount < checklist.length && styles.markReadyBtnPending,
            pressed && styles.pressedScale,
          ]}
          onPress={handleMarkReady}
        >
          <MaterialCommunityIcons name="truck-fast-outline" size={22} color="#FFFFFF" />
          <Text style={styles.markReadyText}>
            Mark Ready for Pickup (पिकअपसाठी तयार करा)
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
  statusAnnouncementBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FCE3D6',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  announcementLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  pulsingPrimaryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  announcementText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  heroProductCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  heroProductRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroProductThumb: {
    width: 68,
    height: 68,
    borderRadius: 12,
  },
  heroProductMeta: {
    flex: 1,
    gap: 2,
  },
  bulkTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.secondary,
    letterSpacing: 0.6,
  },
  heroProductTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  quantityPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  quantityText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dotSeparator: {
    color: COLORS.border,
  },
  priceText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  audioGuideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF1EA',
    padding: 10,
    borderRadius: 14,
  },
  audioGuideBtnActive: {
    backgroundColor: '#BEE8DC',
  },
  audioGuideLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  audioMicCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioGuideTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  audioGuideSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  timelineBentoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
    gap: 12,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timelineTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  timelineStepText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  stagesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stageCol: {
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  stageCircleDone: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#BEE8DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageLabelDone: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  stageCircleActive: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFEDE4',
  },
  stageLabelActive: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  stageCircleUpcoming: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FCE3D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageLabelUpcoming: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  stageOpacityFaded: {
    opacity: 0.5,
  },
  checklistSection: {
    gap: 10,
  },
  checklistHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  checklistTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  checklistCounter: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  checklistItems: {
    gap: 8,
  },
  checkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
    borderLeftWidth: 4,
    borderLeftColor: 'transparent',
  },
  checkCardDone: {
    borderLeftColor: COLORS.secondary,
  },
  checkCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  checkSquare: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FCE3D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkSquareDone: {
    backgroundColor: COLORS.secondary,
  },
  checkTextWrap: {
    flex: 1,
  },
  checkTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  checkTitleStrike: {
    textDecorationLine: 'line-through',
    opacity: 0.75,
  },
  checkSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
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
  markReadyBtn: {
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
  markReadyBtnPending: {
    backgroundColor: COLORS.primary,
  },
  markReadyText: {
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

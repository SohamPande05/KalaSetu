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
  Share,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';

export default function ProductPublishedSuccessScreen() {
  const router = useRouter();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleShareWhatsApp = async () => {
    try {
      await Share.share({
        message:
          'नमस्ते! Check out my newly handcrafted Bamboo Basket on KalaSetu: https://kalasetu.in/p/KALA-4082',
      });
    } catch (e) {
      showToast('Opening WhatsApp catalog share...');
    }
  };

  const handleCopyLink = () => {
    showToast('Listing link copied to clipboard!');
  };

  const handleAudioListen = () => {
    showToast('Playing voice confirmation in Marathi/Hindi...');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Add Craft Product"
        subtitle="यशस्वीरीत्या प्रसिद्ध झाले"
        leftIconName="close"
        onLeftPress={() => router.push('/products' as any)}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Celebratory Section */}
        <View style={styles.celebrationCenter}>
          {/* Ambient Glow */}
          <View style={styles.ambientCelebrationGlow} />

          {/* Celebration Badge with Botanical Leaf Iconography */}
          <View style={styles.badgeWrap}>
            <View style={styles.botanicalOuterCircle}>
              <MaterialCommunityIcons
                name="leaf"
                size={88}
                color="rgba(63, 102, 92, 0.18)"
                style={styles.leafBgIcon}
              />
              <View style={styles.terracottaCoreCircle}>
                <MaterialCommunityIcons name="check-all" size={38} color="#FFFFFF" />
              </View>
            </View>

            {/* Spoken Audio Feedback Pill */}
            <Pressable
              style={({ pressed }) => [styles.listenFeedbackPill, pressed && styles.pressedState]}
              onPress={handleAudioListen}
            >
              <MaterialCommunityIcons name="volume-high" size={16} color={COLORS.primary} />
              <Text style={styles.listenFeedbackText}>सुनें (Listen)</Text>
            </Pressable>
          </View>

          {/* Headlines */}
          <Text style={styles.successHeadline}>Your product is listed!</Text>
          <Text style={styles.successMarathi}>तुमची हस्तकला यशस्वीपणे प्रसिद्ध झाली!</Text>
          <Text style={styles.successSubtext}>
            Your craft is now ready to be discovered by buyers across India.
          </Text>
        </View>

        {/* Compact Product Preview Card */}
        <View style={styles.previewCard}>
          <View style={styles.previewTopRow}>
            <View style={styles.thumbWrap}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=300&auto=format&fit=crop',
                }}
                style={styles.thumbImage}
              />
              <View style={styles.aspectRatioPill}>
                <Text style={styles.aspectRatioText}>1:1</Text>
              </View>
            </View>

            <View style={styles.previewMeta}>
              <View style={styles.statusRow}>
                <View style={styles.activePill}>
                  <View style={styles.activeDot} />
                  <Text style={styles.activePillText}>Active</Text>
                </View>
                <Text style={styles.itemCodeText}>#KALA-4082</Text>
              </View>

              <Text style={styles.previewTitle} numberOfLines={1}>
                Handwoven Bamboo Basket
              </Text>

              <View style={styles.priceRow}>
                <Text style={styles.previewPrice}>₹700 – ₹900</Text>
                <Text style={styles.previewCategory}>• Home Decor</Text>
              </View>
            </View>
          </View>

          {/* Visual Story Audio Snippet Strip */}
          <View style={styles.storySnippetStrip}>
            <View style={styles.storySnippetLeft}>
              <MaterialCommunityIcons name="waveform" size={18} color={COLORS.secondary} />
              <Text style={styles.storySnippetText}>Voice story generated in Hindi</Text>
            </View>
            <Pressable
              style={styles.storyPreviewBtn}
              onPress={() => showToast('Playing generated craft story preview...')}
            >
              <Text style={styles.storyPreviewText}>Preview</Text>
              <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.secondary} />
            </Pressable>
          </View>
        </View>

        {/* Bento Visibility & Payout Information Matrix */}
        <View style={styles.bentoMatrix}>
          {/* Visibility Status Bento */}
          <View style={styles.bentoInfoCard}>
            <View style={styles.bentoIconCircle}>
              <MaterialCommunityIcons name="hubspot" size={22} color={COLORS.primary} />
            </View>
            <View style={styles.bentoContent}>
              <Text style={styles.bentoTitle}>Live in Key Regions</Text>
              <Text style={styles.bentoDesc}>
                Your listing is visible to relevant buyers in{' '}
                <Text style={styles.bentoHighlight}>Mumbai, Pune, and Bangalore</Text> looking for
                authentic handmade crafts.
              </Text>
            </View>
          </View>

          {/* Payout Direct Guarantee Bento */}
          <View style={styles.bentoInfoCard}>
            <View style={[styles.bentoIconCircle, { backgroundColor: '#BEE8DC' }]}>
              <MaterialCommunityIcons name="bank-outline" size={22} color={COLORS.secondary} />
            </View>
            <View style={styles.bentoContent}>
              <Text style={styles.bentoTitle}>Guaranteed UPI Payouts</Text>
              <Text style={styles.bentoDesc}>
                Direct payments transfer to your bank via UPI within{' '}
                <Text style={styles.bentoHighlight}>24h of delivery</Text>. Zero hidden commissions.
              </Text>
            </View>
          </View>
        </View>

        {/* Action CTAs Stack */}
        <View style={styles.actionsStack}>
          {/* Primary CTA */}
          <Pressable
            style={({ pressed }) => [styles.viewProductBtn, pressed && styles.pressedScale]}
            onPress={() => router.push('/products' as any)}
          >
            <MaterialCommunityIcons name="eye-outline" size={22} color="#FFFFFF" />
            <Text style={styles.viewProductText}>View My Products (उत्पादने पहा)</Text>
          </Pressable>

          {/* Secondary CTA */}
          <Pressable
            style={({ pressed }) => [styles.addAnotherBtn, pressed && styles.pressedScale]}
            onPress={() => router.push('/products/add' as any)}
          >
            <MaterialCommunityIcons name="plus-circle-outline" size={22} color={COLORS.text} />
            <Text style={styles.addAnotherText}>+ Add Another Product (दुसरे उत्पादन)</Text>
          </Pressable>

          {/* Small Share Row */}
          <View style={styles.shareRow}>
            <Pressable
              style={({ pressed }) => [styles.whatsappBtn, pressed && styles.pressedState]}
              onPress={handleShareWhatsApp}
            >
              <MaterialCommunityIcons name="whatsapp" size={20} color="#25D366" />
              <Text style={styles.whatsappText}>Share on WhatsApp</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.copyLinkBtn, pressed && styles.pressedState]}
              onPress={handleCopyLink}
            >
              <MaterialCommunityIcons name="content-copy" size={18} color={COLORS.textSecondary} />
              <Text style={styles.copyLinkText}>Copy Link</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <View style={styles.toastContainer}>
          <MaterialCommunityIcons name="check-circle" size={18} color="#C1EBDF" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}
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
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(252, 227, 214, 0.7)',
    zIndex: -1,
  },
  badgeWrap: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 16,
  },
  botanicalOuterCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#C1EBDF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
    overflow: 'hidden',
  },
  leafBgIcon: {
    position: 'absolute',
  },
  terracottaCoreCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 3,
  },
  listenFeedbackPill: {
    position: 'absolute',
    bottom: -10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  listenFeedbackText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  successHeadline: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
    textAlign: 'center',
    marginTop: 6,
  },
  successMarathi: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 2,
  },
  successSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 290,
    marginTop: 4,
    lineHeight: 20,
  },
  previewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
    gap: 12,
  },
  previewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  thumbWrap: {
    position: 'relative',
    width: 86,
    height: 86,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FFEADF',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  aspectRatioPill: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(37, 25, 17, 0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  aspectRatioText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  previewMeta: {
    flex: 1,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#C1EBDF',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.secondary,
  },
  activePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  itemCodeText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 2,
  },
  previewPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  previewCategory: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  storySnippetStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF1EA',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  storySnippetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  storySnippetText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  storyPreviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  storyPreviewText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  bentoMatrix: {
    gap: 10,
  },
  bentoInfoCard: {
    backgroundColor: '#FFF1EA',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  bentoIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  bentoContent: {
    flex: 1,
  },
  bentoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  bentoDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  bentoHighlight: {
    fontWeight: '700',
    color: COLORS.text,
  },
  actionsStack: {
    gap: 10,
    marginTop: 6,
  },
  viewProductBtn: {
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
  viewProductText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  addAnotherBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FCE3D6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addAnotherText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  shareRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 4,
  },
  whatsappBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  whatsappText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  copyLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  copyLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  toastContainer: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    backgroundColor: '#251911',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 99,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
  pressedState: {
    opacity: 0.7,
  },
});

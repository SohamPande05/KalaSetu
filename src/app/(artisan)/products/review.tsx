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
  Modal,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';
import { parseProductPhotos, parseProductRecording } from '@/lib/product-media';

export default function ReviewCraftScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    photos?: string | string[];
    recording?: string | string[];
  }>();
  const { photos, error: photosError } = parseProductPhotos(params.photos);
  const { recording, error: recordingError } = parseProductRecording(params.recording);
  const mediaError = photosError || recordingError;
  const audioPlayer = useAudioPlayer(recording?.uri ?? null);
  const audioPlayerStatus = useAudioPlayerStatus(audioPlayer);

  // Field states
  const [title, setTitle] = useState('Handwoven Bamboo Basket');
  const [titleMarathi, setTitleMarathi] = useState('हस्तनिर्मित बांबू टोपली');
  const [category, setCategory] = useState('Home Decor • Traditional Utility');
  const [materials, setMaterials] = useState([
    'Natural Bamboo (बांबू)',
    'Natural Fiber (नैसर्गिक दोरा)',
  ]);
  const [description, setDescription] = useState(
    'A beautiful handwoven bamboo basket made using traditional techniques. Durable, lightweight, and ideal for fruit display or conscious storage.'
  );
  const [craftStory, setCraftStory] = useState(
    'Made by hand using traditional bamboo weaving techniques passed down through generations in Kolhapur. Zero synthetic glues or plastics.'
  );
  const [price, setPrice] = useState('850');

  // Edit Modal State
  const [editModalField, setEditModalField] = useState<string | null>(null);
  const [tempEditValue, setTempEditValue] = useState('');

  const toggleAudio = async () => {
    if (!recording) return;
    try {
      if (audioPlayerStatus.playing) {
        audioPlayer.pause();
      } else {
        if (audioPlayerStatus.didJustFinish) await audioPlayer.seekTo(0);
        audioPlayer.play();
      }
    } catch (error) {
      Alert.alert(
        'Audio playback failed',
        error instanceof Error ? error.message : 'Could not play the product story.'
      );
    }
  };

  const handleOpenEdit = (field: string, currentVal: string) => {
    setEditModalField(field);
    setTempEditValue(currentVal);
  };

  const handleSaveEdit = () => {
    if (editModalField === 'title') setTitle(tempEditValue);
    else if (editModalField === 'category') setCategory(tempEditValue);
    else if (editModalField === 'description') setDescription(tempEditValue);
    else if (editModalField === 'craftStory') setCraftStory(tempEditValue);
    setEditModalField(null);
  };

  const handleProceedToPricing = () => {
    if (mediaError || !recording) return;
    router.push('/products/price-recommendation' as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Add Craft Product"
        subtitle="पायरी ४: माहिती तपासा आणि बदला"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status & Celebration Banner */}
        <View style={styles.celebrationBanner}>
          <View style={styles.sahayakTagRow}>
            <MaterialCommunityIcons name="information-outline" size={18} color={COLORS.primary} />
            <Text style={styles.sahayakTagText}>REVIEW PROTOTYPE</Text>
          </View>
          <Text style={styles.celebrationTitle}>Your media is ready</Text>
          <Text style={styles.celebrationSubtitle}>
            Listing text below is sample content; AI generation and saving are not connected yet.
          </Text>
        </View>

        {/* Audio Guidance Voice Strip */}
        <Pressable
          style={({ pressed }) => [
            styles.audioPillBtn,
            audioPlayerStatus.playing && styles.audioPillBtnActive,
            pressed && styles.pressedState,
          ]}
          disabled={!recording}
          onPress={() => void toggleAudio()}
        >
          <View style={styles.audioPillLeft}>
            <View style={styles.audioMicCircle}>
              <MaterialCommunityIcons
                name={audioPlayerStatus.playing ? 'pause' : 'volume-high'}
                size={22}
                color="#FFFFFF"
              />
            </View>
            <View style={styles.audioPillTextWrap}>
              <Text style={styles.audioPillTitle}>Product story recording</Text>
              <Text style={styles.audioPillSub}>
                {recording
                  ? `${audioPlayerStatus.playing ? 'Playing' : 'Play'} • ${recording.durationSeconds}s`
                  : mediaError}
              </Text>
            </View>
          </View>

          <View style={styles.waveletContainer}>
            <View style={[styles.waveletBar, { height: audioPlayerStatus.playing ? 16 : 8 }]} />
            <View style={[styles.waveletBar, { height: audioPlayerStatus.playing ? 26 : 14 }]} />
            <View style={[styles.waveletBar, { height: audioPlayerStatus.playing ? 18 : 10 }]} />
          </View>
        </Pressable>

        {/* Editorial Image Canvas */}
        <View style={styles.imageCanvasCard}>
          {photos[0] ? (
            <Image
              source={{ uri: photos[0].uri }}
              style={styles.canvasImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.photoPlaceholder}>
              <MaterialCommunityIcons name="image-off-outline" size={40} color={COLORS.textMuted} />
            </View>
          )}

          {/* Top Craft Verified Badge */}
          <View style={styles.verifiedBadge}>
            <MaterialCommunityIcons name="image-multiple-outline" size={16} color={COLORS.secondary} />
            <Text style={styles.verifiedBadgeText}>
              {photos.length} photo{photos.length === 1 ? '' : 's'} selected
            </Text>
          </View>

          {/* Quick Edit Photo Trigger */}
          <Pressable
            style={({ pressed }) => [styles.editPhotoBtn, pressed && styles.pressedState]}
            onPress={() => router.push('/products/add' as any)}
          >
            <MaterialCommunityIcons name="camera" size={16} color={COLORS.primary} />
            <Text style={styles.editPhotoText}>Edit Photo ✎</Text>
          </Pressable>
        </View>
        {!!mediaError && (
          <Text accessibilityRole="alert" style={styles.mediaErrorText}>
            {mediaError}
          </Text>
        )}

        {/* Trust Reassurance Box */}
        <View style={styles.trustBox}>
          <MaterialCommunityIcons name="lightbulb-outline" size={22} color={COLORS.secondary} />
          <View style={styles.trustTextWrap}>
            <Text style={styles.trustTitle}>You have full control</Text>
            <Text style={styles.trustDesc}>
              This prototype shows sample listing details. Real AI suggestions and saving are not connected yet.
            </Text>
          </View>
        </View>

        {/* Bento Field Cards */}

        {/* 1. Product Title Card */}
        <View style={styles.bentoCard}>
          <View style={styles.bentoCardHeader}>
            <View style={styles.aiFieldTag}>
              <MaterialCommunityIcons name="auto-fix" size={14} color={COLORS.primary} />
              <Text style={styles.aiFieldTagText}>AI suggested title</Text>
            </View>
            <Pressable
              style={styles.fieldEditBtn}
              onPress={() => handleOpenEdit('title', title)}
            >
              <Text style={styles.fieldEditText}>Edit</Text>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <Text style={styles.bentoTitleText}>{title}</Text>
          <Text style={styles.bentoMarathiSub}>{titleMarathi}</Text>
        </View>

        {/* 2. Category Card */}
        <View style={styles.bentoCard}>
          <View style={styles.bentoCardHeader}>
            <View style={styles.aiFieldTag}>
              <MaterialCommunityIcons name="auto-fix" size={14} color={COLORS.primary} />
              <Text style={styles.aiFieldTagText}>AI category match</Text>
            </View>
            <Pressable
              style={styles.fieldEditBtn}
              onPress={() => handleOpenEdit('category', category)}
            >
              <Text style={styles.fieldEditText}>Edit</Text>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <View style={styles.categoryContentRow}>
            <MaterialCommunityIcons name="home-roof" size={22} color={COLORS.secondary} />
            <Text style={styles.categoryText}>{category}</Text>
          </View>
        </View>

        {/* 3. Materials Card */}
        <View style={styles.bentoCard}>
          <View style={styles.bentoCardHeader}>
            <View style={styles.aiFieldTag}>
              <MaterialCommunityIcons name="auto-fix" size={14} color={COLORS.primary} />
              <Text style={styles.aiFieldTagText}>Detected materials</Text>
            </View>
            <Pressable
              style={styles.fieldEditBtn}
              onPress={() => Alert.alert('Materials', 'Bamboo and natural fiber detected from your craft photo.')}
            >
              <Text style={styles.fieldEditText}>Edit</Text>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <View style={styles.materialsChipsRow}>
            {materials.map((mat, i) => (
              <View key={`mat-${i}`} style={styles.materialChip}>
                <View
                  style={[
                    styles.materialDot,
                    { backgroundColor: i === 0 ? COLORS.secondary : COLORS.tertiary },
                  ]}
                />
                <Text style={styles.materialChipText}>{mat}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 4. Description Card */}
        <View style={styles.bentoCard}>
          <View style={styles.bentoCardHeader}>
            <View style={styles.aiFieldTag}>
              <MaterialCommunityIcons name="auto-fix" size={14} color={COLORS.primary} />
              <Text style={styles.aiFieldTagText}>Listing summary</Text>
            </View>
            <Pressable
              style={styles.fieldEditBtn}
              onPress={() => handleOpenEdit('description', description)}
            >
              <Text style={styles.fieldEditText}>Edit</Text>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <Text style={styles.descriptionText}>{description}</Text>
        </View>

        {/* 5. Craft Story Card */}
        <View style={[styles.bentoCard, styles.craftStoryCard]}>
          <View style={styles.bentoCardHeader}>
            <View style={styles.storyHeaderLeft}>
              <MaterialCommunityIcons name="feather" size={18} color={COLORS.tertiary} />
              <Text style={styles.storyTagText}>Artisan Craft Story</Text>
            </View>
            <Pressable
              style={styles.fieldEditBtn}
              onPress={() => handleOpenEdit('craftStory', craftStory)}
            >
              <Text style={styles.fieldEditText}>Edit</Text>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <Text style={styles.craftStoryQuote}>“{craftStory}”</Text>
          <View style={styles.storyFooter}>
            <MaterialCommunityIcons name="sprout-outline" size={16} color={COLORS.secondary} />
            <Text style={styles.storyFooterText}>
              Artisan-Reported: Biodegradable Materials • Kolhapur Artisan Cluster
            </Text>
          </View>
        </View>

        {/* 6. Suggested Pricing Card */}
        <View style={styles.pricingCard}>
          <View>
            <Text style={styles.priceLabel}>Recommended Fair Price</Text>
            <Text style={styles.priceValue}>₹ {price}</Text>
          </View>
          <View style={styles.benchmarkedBadge}>
            <MaterialCommunityIcons name="check-circle" size={14} color={COLORS.secondary} />
            <Text style={styles.benchmarkedText}>Fair-Craft Benchmarked</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Dock */}
      <View style={styles.bottomDock}>
        <View style={styles.payoutReassuranceRow}>
          <MaterialCommunityIcons name="bank" size={16} color={COLORS.secondary} />
          <Text style={styles.payoutReassuranceText}>
            Direct bank payments via UPI upon sale. No middleman fees.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={!!mediaError || !recording}
          style={({ pressed }) => [
            styles.primaryCtaBtn,
            pressed && styles.pressedScale,
            (!!mediaError || !recording) && styles.disabledButton,
          ]}
          onPress={handleProceedToPricing}
        >
          <Text style={styles.primaryCtaText}>Looks Good</Text>
          <MaterialCommunityIcons name="arrow-right" size={22} color="#FFFFFF" />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.secondaryCtaBtn, pressed && styles.pressedState]}
          onPress={() => Alert.alert('Edit Mode', 'You can tap Edit on any individual card above to fine tune details.')}
        >
          <MaterialCommunityIcons name="tune" size={18} color={COLORS.text} />
          <Text style={styles.secondaryCtaText}>Edit All Details</Text>
        </Pressable>
      </View>

      {/* Quick Edit Modal */}
      <Modal visible={!!editModalField} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit {editModalField}</Text>
            <TextInput
              style={styles.modalInput}
              value={tempEditValue}
              onChangeText={setTempEditValue}
              multiline
              autoFocus
            />
            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancelBtn}
                onPress={() => setEditModalField(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalSaveBtn} onPress={handleSaveEdit}>
                <Text style={styles.modalSaveText}>Save Changes</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 170,
    gap: 14,
  },
  celebrationBanner: {
    gap: 4,
  },
  sahayakTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sahayakTagText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.8,
  },
  celebrationTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  celebrationSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  audioPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFEADF',
    padding: 12,
    borderRadius: 18,
  },
  audioPillBtnActive: {
    backgroundColor: '#C1EBDF',
  },
  audioPillLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  audioMicCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioPillTextWrap: {
    flex: 1,
  },
  audioPillTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  audioPillSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  waveletContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingRight: 6,
  },
  waveletBar: {
    width: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
  },
  imageCanvasCard: {
    position: 'relative',
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#FCE3D6',
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
  canvasImage: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaErrorText: {
    color: COLORS.error,
    backgroundColor: '#FFF1EA',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
  },
  verifiedBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  editPhotoBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editPhotoText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  trustBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: 'rgba(190, 232, 220, 0.35)',
    padding: 14,
    borderRadius: 18,
  },
  trustTextWrap: {
    flex: 1,
  },
  trustTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  trustDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  bentoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    gap: 6,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  bentoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aiFieldTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFEADF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  aiFieldTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  fieldEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  fieldEditText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  bentoTitleText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
  },
  bentoMarathiSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  categoryContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  categoryText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  materialsChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  materialChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FCE3D6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  materialDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  materialChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 22,
    marginTop: 4,
  },
  craftStoryCard: {
    backgroundColor: '#FFF1EA',
  },
  storyHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  storyTagText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.tertiary,
  },
  craftStoryQuote: {
    fontSize: 14,
    fontStyle: 'italic',
    color: COLORS.text,
    lineHeight: 22,
    marginTop: 4,
  },
  storyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(222, 192, 183, 0.4)',
  },
  storyFooterText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    flex: 1,
  },
  pricingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  priceLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  priceValue: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  benchmarkedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  benchmarkedText: {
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
    gap: 8,
  },
  payoutReassuranceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  payoutReassuranceText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  primaryCtaBtn: {
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryCtaText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryCtaBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFEADF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryCtaText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(37, 25, 17, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    textTransform: 'capitalize',
  },
  modalInput: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#DEC0B7',
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  modalSaveBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  modalSaveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
  disabledButton: {
    opacity: 0.5,
  },
  pressedState: {
    opacity: 0.7,
  },
});

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import {
  normalizeVoiceLanguageCode,
  parseProductDraft,
  type ProductDraft,
} from '@/lib/digitalize';
import { parseProductPhotos, parseProductRecording } from '@/lib/product-media';
import {
  listCategories,
  matchCategoryId,
  saveProductDraft,
  type CategoryOption,
} from '@/lib/products';

type EditableField =
  | 'title'
  | 'titleNative'
  | 'category'
  | 'materials'
  | 'description'
  | 'craftStory'
  | 'technique'
  | 'dimensions'
  | 'careInstructions';

const FIELD_LABELS: Record<EditableField, string> = {
  title: 'Product Title',
  titleNative: 'Title in Your Language',
  category: 'Category',
  materials: 'Materials (comma-separated)',
  description: 'Description',
  craftStory: 'Craft Story',
  technique: 'Technique',
  dimensions: 'Dimensions',
  careInstructions: 'Care Instructions',
};

export default function ReviewCraftScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    photos?: string | string[];
    recording?: string | string[];
    languageCode?: string | string[];
    draft?: string | string[];
  }>();
  const { photos, error: photosError } = parseProductPhotos(params.photos);
  const { recording, error: recordingError } = parseProductRecording(params.recording);
  const { draft, error: draftError } = parseProductDraft(params.draft);
  const languageCode = normalizeVoiceLanguageCode(params.languageCode);
  const mediaError = photosError || recordingError;
  const audioPlayer = useAudioPlayer(recording?.uri ?? null);
  const audioPlayerStatus = useAudioPlayerStatus(audioPlayer);

  // Field states hydrated from the real AI draft (never silently fabricated)
  const [title, setTitle] = useState(draft?.title ?? '');
  const [titleNative, setTitleNative] = useState(draft?.title_native ?? '');
  const [category, setCategory] = useState(draft?.category ?? '');
  const [materials, setMaterials] = useState<string[]>(draft?.materials ?? []);
  const [description, setDescription] = useState(draft?.description ?? '');
  const [craftStory, setCraftStory] = useState(draft?.craft_story ?? '');
  const [technique, setTechnique] = useState(draft?.technique ?? '');
  const [dimensions, setDimensions] = useState(draft?.dimensions ?? '');
  const [careInstructions, setCareInstructions] = useState(draft?.care_instructions ?? '');
  const [price, setPrice] = useState('');

  // Category lookup & draft save state
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    let active = true;
    void listCategories()
      .then((rows) => {
        if (!active) return;
        setCategories(rows);
        setSelectedCategoryId((current) => current || matchCategoryId(draft?.category ?? '', rows));
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCategoryError(
          error instanceof Error ? error.message : 'Could not load craft categories.'
        );
      });
    return () => {
      active = false;
    };
  }, [draft?.category]);

  // Edit Modal State
  const [editModalField, setEditModalField] = useState<EditableField | null>(null);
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

  const handleOpenEdit = (field: EditableField, currentVal: string) => {
    setEditModalField(field);
    setTempEditValue(currentVal);
  };

  const handleSaveEdit = () => {
    if (editModalField === 'title') setTitle(tempEditValue.trim());
    else if (editModalField === 'titleNative') setTitleNative(tempEditValue.trim());
    else if (editModalField === 'category') setCategory(tempEditValue.trim());
    else if (editModalField === 'materials') {
      setMaterials(
        tempEditValue
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      );
    } else if (editModalField === 'description') setDescription(tempEditValue.trim());
    else if (editModalField === 'craftStory') setCraftStory(tempEditValue.trim());
    else if (editModalField === 'technique') setTechnique(tempEditValue.trim());
    else if (editModalField === 'dimensions') setDimensions(tempEditValue.trim());
    else if (editModalField === 'careInstructions') setCareInstructions(tempEditValue.trim());
    setEditModalField(null);
  };

  const buildReviewedDraft = (): ProductDraft => ({
    title,
    title_native: titleNative,
    category,
    materials,
    description,
    craft_story: craftStory,
    technique,
    dimensions,
    care_instructions: careInstructions,
    transcript: draft?.transcript ?? '',
    detected_language: draft?.detected_language ?? null,
  });

  const handleSaveDraft = async () => {
    if (mediaError || !recording || !draft || isSaving) return;
    setSaveError('');

    if (!title.trim()) {
      setSaveError('Enter a product title before saving your draft.');
      return;
    }
    if (!selectedCategoryId) {
      setSaveError('Select a database category on the Category card before saving.');
      return;
    }

    const numericPrice = price.trim() ? Number(price) : null;
    if (numericPrice !== null && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      setSaveError('Enter a valid selling price greater than 0, or leave it blank for now.');
      return;
    }

    setIsSaving(true);
    try {
      const saved = await saveProductDraft({
        photos,
        recording,
        draft: buildReviewedDraft(),
        categoryId: selectedCategoryId,
        priceMin: numericPrice,
        priceMax: numericPrice,
      });
      router.replace({
        pathname: '/products/[id]',
        params: { id: saved.id },
      } as any);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : 'Could not save your product draft.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleProceedToPricing = () => {
    if (mediaError || !recording || !draft) return;
    router.push({
      pathname: '/products/price-recommendation',
      params: {
        photos: JSON.stringify(photos),
        recording: JSON.stringify(recording),
        languageCode,
        draft: JSON.stringify(buildReviewedDraft()),
        price,
        categoryId: selectedCategoryId,
      },
    } as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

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
            <MaterialCommunityIcons
              name={draftError ? 'alert-circle-outline' : 'auto-fix'}
              size={18}
              color={draftError ? COLORS.error : COLORS.primary}
            />
            <Text style={[styles.sahayakTagText, draftError && { color: COLORS.error }]}>
              {draftError ? 'DRAFT MISSING' : 'AI DRAFT — REVIEW & EDIT'}
            </Text>
          </View>
          <Text style={styles.celebrationTitle}>
            {draftError ? 'Generate a draft first' : 'Review your listing'}
          </Text>
          <Text style={styles.celebrationSubtitle}>
            {draftError
              ? draftError
              : 'Every field below came from Sarvam + Gemini. Edit anything you like — saving & publishing to Supabase is next (Step 6).'}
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
              contentFit="cover"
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
              {draft?.transcript
                ? `Transcript: “${draft.transcript}”`
                : 'AI suggestions are always editable and never published automatically.'}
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
          <Text style={styles.bentoTitleText}>{title || 'Tap Edit to add a title'}</Text>
          <Pressable onPress={() => handleOpenEdit('titleNative', titleNative)}>
            <Text style={styles.bentoMarathiSub}>
              {titleNative || 'Tap here to add title in your language'}
            </Text>
          </Pressable>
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
            <Text style={styles.categoryText}>
              {categories.find((c) => c.id === selectedCategoryId)?.name_en ||
                category ||
                'Select a category'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            style={styles.categoryPickerBtn}
            onPress={() => setCategoryModalVisible(true)}
          >
            <Text style={styles.categoryPickerBtnText}>
              {selectedCategoryId ? 'Change catalog category' : 'Choose catalog category (required to save)'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={18} color={COLORS.primary} />
          </Pressable>
          {!!categoryError && <Text style={styles.mediaErrorText}>{categoryError}</Text>}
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
              onPress={() => handleOpenEdit('materials', materials.join(', '))}
            >
              <Text style={styles.fieldEditText}>Edit</Text>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <View style={styles.materialsChipsRow}>
            {materials.length ? (
              materials.map((mat, i) => (
                <View key={`mat-${i}`} style={styles.materialChip}>
                  <View
                    style={[
                      styles.materialDot,
                      { backgroundColor: i % 2 === 0 ? COLORS.secondary : COLORS.tertiary },
                    ]}
                  />
                  <Text style={styles.materialChipText}>{mat}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.bentoMarathiSub}>No materials mentioned — tap Edit to add.</Text>
            )}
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
          <Text style={styles.descriptionText}>
            {description || 'No description generated — tap Edit to add.'}
          </Text>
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
          <Text style={styles.craftStoryQuote}>
            {craftStory ? `“${craftStory}”` : 'No craft story mentioned — tap Edit to add.'}
          </Text>
          <View style={styles.storyFooter}>
            <MaterialCommunityIcons name="sprout-outline" size={16} color={COLORS.secondary} />
            <Text style={styles.storyFooterText}>
              {draft?.detected_language
                ? `Detected language: ${draft.detected_language}`
                : 'Grounded strictly in your voice recording'}
            </Text>
          </View>
        </View>

        {/* 6. Extra Craft Details */}
        <View style={styles.bentoCard}>
          <View style={styles.bentoCardHeader}>
            <Text style={styles.aiFieldTagText}>Technique</Text>
            <Pressable
              style={styles.fieldEditBtn}
              onPress={() => handleOpenEdit('technique', technique)}
            >
              <Text style={styles.fieldEditText}>Edit</Text>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <Text style={styles.descriptionText}>{technique || 'Not specified'}</Text>
        </View>

        <View style={styles.bentoCard}>
          <View style={styles.bentoCardHeader}>
            <Text style={styles.aiFieldTagText}>Dimensions</Text>
            <Pressable
              style={styles.fieldEditBtn}
              onPress={() => handleOpenEdit('dimensions', dimensions)}
            >
              <Text style={styles.fieldEditText}>Edit</Text>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <Text style={styles.descriptionText}>{dimensions || 'Not specified'}</Text>
        </View>

        <View style={styles.bentoCard}>
          <View style={styles.bentoCardHeader}>
            <Text style={styles.aiFieldTagText}>Care Instructions</Text>
            <Pressable
              style={styles.fieldEditBtn}
              onPress={() => handleOpenEdit('careInstructions', careInstructions)}
            >
              <Text style={styles.fieldEditText}>Edit</Text>
              <MaterialCommunityIcons name="pencil" size={14} color={COLORS.primary} />
            </Pressable>
          </View>
          <Text style={styles.descriptionText}>{careInstructions || 'Not specified'}</Text>
        </View>

        {/* 7. Artisan Price Input Card */}
        <View style={styles.pricingCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.priceLabel}>Your Selling Price (₹)</Text>
            <TextInput
              style={styles.priceInput}
              value={price}
              onChangeText={(val) => setPrice(val.replace(/\D/g, ''))}
              placeholder="Enter price in ₹"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
            />
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Dock */}
      <View style={styles.bottomDock}>
        {!!saveError && (
          <Text accessibilityRole="alert" style={styles.mediaErrorText}>
            {saveError}
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          disabled={!!mediaError || !recording || !draft || isSaving}
          style={({ pressed }) => [
            styles.primaryCtaBtn,
            pressed && styles.pressedScale,
            (!!mediaError || !recording || !draft || isSaving) && styles.disabledButton,
          ]}
          onPress={() => void handleSaveDraft()}
        >
          {isSaving ? (
            <>
              <ActivityIndicator color="#FFFFFF" />
              <Text style={styles.primaryCtaText}>Saving Draft & Uploading Media…</Text>
            </>
          ) : (
            <>
              <MaterialCommunityIcons name="content-save-outline" size={22} color="#FFFFFF" />
              <Text style={styles.primaryCtaText}>Save as Draft</Text>
            </>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={!!mediaError || !recording || !draft || isSaving}
          style={({ pressed }) => [
            styles.secondaryCtaBtn,
            pressed && styles.pressedState,
            (!!mediaError || !recording || !draft || isSaving) && styles.disabledButton,
          ]}
          onPress={handleProceedToPricing}
        >
          <MaterialCommunityIcons name="cash-multiple" size={18} color={COLORS.text} />
          <Text style={styles.secondaryCtaText}>Fair Pricing Guide</Text>
        </Pressable>
      </View>

      {/* Category Picker Modal */}
      <Modal
        visible={categoryModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setCategoryModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Choose catalog category</Text>
            <FlatList
              data={categories}
              keyExtractor={(item) => item.id}
              style={{ maxHeight: 320 }}
              ListEmptyComponent={
                <Text style={styles.bentoMarathiSub}>
                  No categories found in Supabase. Seed public.categories first.
                </Text>
              }
              renderItem={({ item }) => {
                const active = item.id === selectedCategoryId;
                return (
                  <Pressable
                    style={[styles.categoryOptionRow, active && styles.categoryOptionActive]}
                    onPress={() => {
                      setSelectedCategoryId(item.id);
                      setCategory(item.name_en);
                      setCategoryModalVisible(false);
                      setSaveError('');
                    }}
                  >
                    <Text style={[styles.categoryText, active && { color: COLORS.primary }]}>
                      {item.name_en}
                    </Text>
                    {active && (
                      <MaterialCommunityIcons name="check-circle" size={18} color={COLORS.primary} />
                    )}
                  </Pressable>
                );
              }}
            />
            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancelBtn}
                onPress={() => setCategoryModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Close</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Quick Edit Modal */}
      <Modal visible={!!editModalField} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Edit {editModalField ? FIELD_LABELS[editModalField] : ''}
            </Text>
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
  priceInput: {
    minHeight: 48,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#DEC0B7',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: '#FCF8F6',
  },
  categoryPickerBtn: {
    marginTop: 8,
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryPickerBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  categoryOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  categoryOptionActive: {
    backgroundColor: COLORS.primarySoft,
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

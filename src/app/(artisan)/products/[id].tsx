import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader, StatusBadge } from '@/components/ui';
import ArtisanBottomNav from '@/components/artisan-bottom-nav';
import {
  deleteProduct,
  formatProductPrice,
  getMyProductById,
  updateProductStatus,
  type SavedProduct,
} from '@/lib/products';

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const productId = Array.isArray(id) ? id[0] : id;

  const [product, setProduct] = useState<SavedProduct | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isMutating, setIsMutating] = useState(false);
  const [publishModalVisible, setPublishModalVisible] = useState(false);
  const [pauseModalVisible, setPauseModalVisible] = useState(false);

  const audioPlayer = useAudioPlayer(product?.voice_story_url ?? null);
  const audioStatus = useAudioPlayerStatus(audioPlayer);

  const loadProduct = useCallback(async () => {
    if (!productId) {
      setErrorMessage('Missing product ID.');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      const row = await getMyProductById(productId);
      setProduct(row);
      setSelectedImageIdx(0);
      if (!row) {
        setErrorMessage('This product could not be found or you do not have access to it.');
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not load product details.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  useFocusEffect(
    useCallback(() => {
      void loadProduct();
    }, [loadProduct])
  );

  const toggleAudio = async () => {
    if (!product?.voice_story_url) return;
    try {
      if (audioStatus.playing) {
        audioPlayer.pause();
      } else {
        if (audioStatus.didJustFinish) await audioPlayer.seekTo(0);
        audioPlayer.play();
      }
    } catch (error) {
      Alert.alert(
        'Audio playback failed',
        error instanceof Error ? error.message : 'Could not play the voice story.'
      );
    }
  };

  const handleSetStatus = async (nextStatus: 'active' | 'draft') => {
    if (!product || isMutating) return;
    setIsMutating(true);
    try {
      await updateProductStatus(product.id, nextStatus);
      setProduct({ ...product, status: nextStatus });
      setPublishModalVisible(false);
      setPauseModalVisible(false);
    } catch (error) {
      Alert.alert(
        'Update failed',
        error instanceof Error ? error.message : 'Could not update listing status.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleDelete = async () => {
    if (!product || isMutating) return;
    setIsMutating(true);
    try {
      await deleteProduct(product);
      router.replace('/products');
    } catch (error) {
      Alert.alert(
        'Delete failed',
        error instanceof Error ? error.message : 'Could not delete this product.'
      );
      setIsMutating(false);
    }
  };

  const confirmDelete = () => {
    if (!product) return;
    if (Platform.OS === 'web') {
      void handleDelete();
      return;
    }
    Alert.alert(
      'Delete Product',
      `Permanently remove "${product.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void handleDelete() },
      ]
    );
  };

  const handleShare = async () => {
    if (!product) return;
    try {
      await Share.share({
        message: `Check out "${product.title}" on KalaSetu (${formatProductPrice(product.price_min, product.price_max)}).`,
      });
    } catch {
      // Ignore user cancel.
    }
  };

  const isActive = product?.status === 'active';
  const activeImageUri = product?.images[selectedImageIdx]?.signed_url ?? null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <DetailHeader
        title="Product Details"
        subtitle="उत्पादनाचा तपशील"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
        rightAction={
          product ? (
            <StatusBadge
              status={isActive ? 'active' : 'draft'}
              variant="product"
              label={isActive ? 'Active' : 'Draft'}
            />
          ) : undefined
        }
      />

      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.mutedText}>Loading product…</Text>
        </View>
      ) : !product ? (
        <View style={styles.centerState}>
          <MaterialCommunityIcons name="alert-circle-outline" size={40} color={COLORS.error} />
          <Text style={styles.errorText}>{errorMessage || 'Product not found.'}</Text>
          <Pressable style={styles.secondaryBtn} onPress={() => router.replace('/products')}>
            <Text style={styles.secondaryBtnText}>Back to My Products</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroCard}>
            {activeImageUri ? (
              <Image source={{ uri: activeImageUri }} style={styles.heroImage} contentFit="cover" />
            ) : (
              <View style={styles.imageFallback}>
                <MaterialCommunityIcons name="image-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.mutedText}>Image preview unavailable</Text>
              </View>
            )}
          </View>

          {product.images.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbRow}
            >
              {product.images.map((img, idx) => (
                <Pressable
                  key={img.id}
                  style={[
                    styles.thumbWrap,
                    idx === selectedImageIdx && styles.thumbSelected,
                  ]}
                  onPress={() => setSelectedImageIdx(idx)}
                >
                  {img.signed_url ? (
                    <Image source={{ uri: img.signed_url }} style={styles.thumbImg} contentFit="cover" />
                  ) : (
                    <View style={styles.thumbPlaceholder} />
                  )}
                </Pressable>
              ))}
            </ScrollView>
          )}

          <View style={styles.sectionCard}>
            <Text style={styles.categoryLabel}>{product.category_name}</Text>
            <Text style={styles.titleText}>{product.title}</Text>
            <Text style={styles.priceText}>
              {formatProductPrice(product.price_min, product.price_max)}
            </Text>

            {product.voice_story_url && (
              <Pressable
                style={[styles.audioBtn, audioStatus.playing && styles.audioBtnPlaying]}
                onPress={() => void toggleAudio()}
              >
                <MaterialCommunityIcons
                  name={audioStatus.playing ? 'pause-circle' : 'play-circle'}
                  size={28}
                  color={COLORS.primary}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.audioTitle}>Private Voice Story</Text>
                  <Text style={styles.mutedText}>
                    {audioStatus.playing ? 'Playing recording…' : 'Tap to listen (owner only)'}
                  </Text>
                </View>
              </Pressable>
            )}
          </View>

          {product.materials.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionHeading}>Materials</Text>
              <View style={styles.chipRow}>
                {product.materials.map((material, idx) => (
                  <View key={`${material}-${idx}`} style={styles.chip}>
                    <Text style={styles.chipText}>{material}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Description & Craft Story</Text>
            <Text style={styles.bodyText}>
              {product.description || 'No description saved.'}
            </Text>
          </View>

          <View style={styles.actionSection}>
            {isActive ? (
              <Pressable
                disabled={isMutating}
                style={[styles.pauseBtn, isMutating && styles.disabled]}
                onPress={() => setPauseModalVisible(true)}
              >
                <MaterialCommunityIcons name="pause-circle-outline" size={20} color={COLORS.primary} />
                <Text style={styles.pauseBtnText}>Move back to Draft</Text>
              </Pressable>
            ) : (
              <Pressable
                disabled={isMutating}
                style={[styles.publishBtn, isMutating && styles.disabled]}
                onPress={() => setPublishModalVisible(true)}
              >
                <MaterialCommunityIcons name="publish" size={20} color={COLORS.white} />
                <Text style={styles.publishBtnText}>Publish Listing to Buyers</Text>
              </Pressable>
            )}

            <View style={styles.rowActions}>
              <Pressable style={styles.secondaryBtn} onPress={() => void handleShare()}>
                <MaterialCommunityIcons name="share-variant" size={18} color={COLORS.primary} />
                <Text style={styles.secondaryBtnText}>Share</Text>
              </Pressable>
              <Pressable
                disabled={isMutating}
                style={styles.deleteBtn}
                onPress={confirmDelete}
              >
                <MaterialCommunityIcons name="trash-can-outline" size={18} color={COLORS.error} />
                <Text style={styles.deleteBtnText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      )}

      {/* Explicit Publish Confirmation */}
      <Modal
        visible={publishModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPublishModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Publish this listing?</Text>
            <Text style={styles.bodyText}>
              Once published, this product becomes visible in active buyer queries. Your voice story stays private.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                disabled={isMutating}
                style={styles.modalCancelBtn}
                onPress={() => setPublishModalVisible(false)}
              >
                <Text style={styles.mutedText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={isMutating}
                style={styles.modalConfirmBtn}
                onPress={() => void handleSetStatus('active')}
              >
                {isMutating ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.publishBtnText}>Publish Now</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Pause Confirmation */}
      <Modal
        visible={pauseModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPauseModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Move back to Draft?</Text>
            <Text style={styles.bodyText}>
              This listing will be hidden from buyers and visible only to you.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                disabled={isMutating}
                style={styles.modalCancelBtn}
                onPress={() => setPauseModalVisible(false)}
              >
                <Text style={styles.mutedText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={isMutating}
                style={styles.modalConfirmBtn}
                onPress={() => void handleSetStatus('draft')}
              >
                {isMutating ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.publishBtnText}>Move to Draft</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <ArtisanBottomNav activeTab="products" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 110, gap: 14 },
  heroCard: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceLow,
  },
  heroImage: { width: '100%', height: '100%' },
  imageFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  thumbRow: { gap: 10 },
  thumbWrap: {
    width: 64,
    height: 64,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbSelected: { borderColor: COLORS.primary },
  thumbImg: { width: '100%', height: '100%' },
  thumbPlaceholder: { flex: 1, backgroundColor: COLORS.surfaceLow },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  categoryLabel: { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
  titleText: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  priceText: { fontSize: 19, fontWeight: '800', color: COLORS.primary },
  audioBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 14,
    padding: 12,
  },
  audioBtnPlaying: { backgroundColor: COLORS.secondarySoft },
  audioTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  sectionHeading: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  bodyText: { fontSize: 14, lineHeight: 21, color: COLORS.textSecondary },
  mutedText: { fontSize: 13, color: COLORS.textSecondary },
  errorText: { fontSize: 14, color: COLORS.error, textAlign: 'center' },
  actionSection: { gap: 10, marginTop: 4 },
  publishBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  publishBtnText: { color: COLORS.white, fontSize: 15, fontWeight: '700' },
  pauseBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pauseBtnText: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  rowActions: { flexDirection: 'row', gap: 10 },
  secondaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnText: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },
  deleteBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.errorSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteBtnText: { color: COLORS.error, fontSize: 14, fontWeight: '600' },
  disabled: { opacity: 0.6 },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 6 },
  modalCancelBtn: { paddingHorizontal: 14, paddingVertical: 10 },
  modalConfirmBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.secondary,
  },
});

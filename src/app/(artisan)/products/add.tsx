import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';
import {
  getProductImageMimeType,
  MAX_PRODUCT_IMAGE_BYTES,
  MAX_PRODUCT_PHOTOS,
  type ProductPhotoAsset,
} from '@/lib/product-media';

export default function CaptureCraftPhotoScreen() {
  const router = useRouter();
  const [capturedPhotos, setCapturedPhotos] = useState<ProductPhotoAsset[]>([]);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [currentLanguage, setCurrentLanguage] = useState('मराठी (Marathi)');
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const handleChoosePhotos = async (source: 'camera' | 'library') => {
    const remainingSlots = MAX_PRODUCT_PHOTOS - capturedPhotos.length;
    if (remainingSlots <= 0) {
      setPhotoError(`You can add up to ${MAX_PRODUCT_PHOTOS} product photos.`);
      return;
    }

    setPhotoError('');
    setIsPickingPhoto(true);
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setPhotoError('Allow camera access to take a product photo.');
          return;
        }
      }

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              allowsEditing: false,
              quality: 0.8,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsEditing: false,
              allowsMultipleSelection: true,
              selectionLimit: remainingSlots,
              quality: 0.8,
            });

      if (result.canceled) return;

      const acceptedPhotos: ProductPhotoAsset[] = [];
      const rejectedReasons: string[] = [];
      for (const [index, asset] of result.assets.slice(0, remainingSlots).entries()) {
        const mimeType = getProductImageMimeType(asset.mimeType, asset.fileName, asset.uri);
        if (!mimeType) {
          rejectedReasons.push('Choose JPEG, PNG, or WebP images.');
          continue;
        }

        const fileSize =
          asset.fileSize ??
          asset.file?.size ??
          (Platform.OS === 'web' ? null : new File(asset.uri).size);
        if (typeof fileSize !== 'number' || fileSize <= 0) {
          rejectedReasons.push('Could not read a selected photo. Please choose it again.');
          continue;
        }
        if (fileSize > MAX_PRODUCT_IMAGE_BYTES) {
          rejectedReasons.push('Each photo must be 10 MB or smaller.');
          continue;
        }

        const extension = mimeType.split('/')[1];
        acceptedPhotos.push({
          uri: asset.uri,
          mimeType,
          fileName: asset.fileName || `product-photo-${Date.now()}-${index}.${extension}`,
          fileSize,
        });
      }

      if (acceptedPhotos.length) {
        setCapturedPhotos((current) => [...current, ...acceptedPhotos].slice(0, MAX_PRODUCT_PHOTOS));
        setSelectedPhotoIndex(capturedPhotos.length + acceptedPhotos.length - 1);
      }
      if (rejectedReasons.length) {
        setPhotoError([...new Set(rejectedReasons)].join(' '));
      } else if (!acceptedPhotos.length) {
        setPhotoError('No product photo was selected.');
      }
    } catch (error) {
      setPhotoError(
        error instanceof Error ? error.message : 'Could not open the camera or photo library.'
      );
    } finally {
      setIsPickingPhoto(false);
    }
  };

  const handleRemovePhoto = (index: number) => {
    if (capturedPhotos.length <= 1) {
      setPhotoError('Keep at least one product photo to continue.');
      return;
    }
    setCapturedPhotos((current) => current.filter((_, currentIndex) => currentIndex !== index));
    setSelectedPhotoIndex((current) =>
      current === index ? Math.max(0, index - 1) : current > index ? current - 1 : current
    );
    setPhotoError('');
  };

  const handleProceedToVoice = () => {
    if (!capturedPhotos.length) {
      setPhotoError('Take or choose at least one product photo before continuing.');
      return;
    }
    router.push({
      pathname: '/products/voice-record',
      params: { photos: JSON.stringify(capturedPhotos) },
    } as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Top Header */}
      <DetailHeader
        title="Add New Craft"
        subtitle="नवीन हस्तकला जोडा"
        rightAction={
          <Pressable
            style={({ pressed }) => [styles.langPill, pressed && styles.pressedState]}
            onPress={() => {
              setCurrentLanguage(prev => prev.includes('मराठी') ? 'English' : 'मराठी (Marathi)');
            }}
          >
            <MaterialCommunityIcons name="translate" size={16} color={COLORS.secondary} />
            <Text style={styles.langText}>{currentLanguage.includes('मराठी') ? 'मराठी' : 'EN'}</Text>
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Step Indicator */}
        <View style={styles.stepBadgeRow}>
          <View style={styles.stepPillActive}>
            <Text style={styles.stepPillText}>Step 1 of 5</Text>
          </View>
          <Text style={styles.stepLabel}>Capture Product Photos • फोटो काढा</Text>
        </View>

        {/* Viewfinder Card */}
        <View style={styles.viewfinderCard}>
          {capturedPhotos[selectedPhotoIndex] ? (
            <Image
              source={{ uri: capturedPhotos[selectedPhotoIndex].uri }}
              style={styles.viewfinderImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.emptyViewfinder}>
              <MaterialCommunityIcons name="image-plus-outline" size={40} color="#FFFFFF" />
              <Text style={styles.placeNoticeText}>Take or choose a product photo</Text>
            </View>
          )}

          {/* Viewfinder Overlays */}
          <View style={styles.viewfinderHeaderOverlay}>
            <View style={styles.readyBadge}>
              <View
                style={[
                  styles.greenDot,
                  !capturedPhotos.length && styles.emptyPhotoDot,
                ]}
              />
              <Text style={styles.readyText}>
                {capturedPhotos.length ? 'Photo selected' : 'Photo required'}
              </Text>
            </View>
          </View>

          {/* Viewfinder Corner Framing Brackets */}
          <View style={[styles.cornerBracket, styles.cornerTopLeft]} />
          <View style={[styles.cornerBracket, styles.cornerTopRight]} />
          <View style={[styles.cornerBracket, styles.cornerBottomLeft]} />
          <View style={[styles.cornerBracket, styles.cornerBottomRight]} />

          {/* Center Framing Reticle */}
          <View style={styles.centerTargetContainer}>
            <MaterialCommunityIcons name="crop-free" size={48} color="rgba(255,255,255,0.85)" />
            <View style={styles.placeNoticePill}>
              <Text style={styles.placeNoticeText}>Place product inside frame</Text>
              <Text style={styles.placeNoticeSub}>चौकटीत वस्तू ठेवा</Text>
            </View>
          </View>
        </View>

        {/* Take Photo Action Button */}
        <Pressable
          accessibilityRole="button"
          disabled={isPickingPhoto || capturedPhotos.length >= MAX_PRODUCT_PHOTOS}
          style={({ pressed }) => [
            styles.captureBtn,
            pressed && styles.pressedScale,
            (isPickingPhoto || capturedPhotos.length >= MAX_PRODUCT_PHOTOS) &&
              styles.captureBtnDisabled,
          ]}
          onPress={() => handleChoosePhotos('camera')}
        >
          {isPickingPhoto ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <MaterialCommunityIcons name="camera" size={26} color="#FFFFFF" />
              <Text style={styles.captureBtnText}>Take Photo</Text>
              <View style={styles.marathiBtnPill}>
                <Text style={styles.marathiBtnText}>फोटो घ्या</Text>
              </View>
            </>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={isPickingPhoto || capturedPhotos.length >= MAX_PRODUCT_PHOTOS}
          style={({ pressed }) => [
            styles.libraryBtn,
            pressed && styles.pressedState,
            (isPickingPhoto || capturedPhotos.length >= MAX_PRODUCT_PHOTOS) &&
              styles.captureBtnDisabled,
          ]}
          onPress={() => handleChoosePhotos('library')}
        >
          <MaterialCommunityIcons name="image-multiple-outline" size={20} color={COLORS.primary} />
          <Text style={styles.libraryBtnText}>Choose from gallery</Text>
        </Pressable>
        {!!photoError && (
          <Text accessibilityRole="alert" style={styles.photoError}>
            {photoError}
          </Text>
        )}

        {/* Captured Photos Strip */}
        <View style={styles.thumbnailSection}>
          <View style={styles.thumbnailHeaderRow}>
            <Text style={styles.thumbnailTitle}>
              Product photos ({capturedPhotos.length}/{MAX_PRODUCT_PHOTOS})
            </Text>
            <Text style={styles.thumbnailSubtitle}>Tap to preview or remove</Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnailList}>
            {capturedPhotos.map((photo, idx) => {
              const isSelected = idx === selectedPhotoIndex;
              return (
                <View key={photo.uri} style={styles.thumbWrapper}>
                  <Pressable
                    style={[styles.thumbCard, isSelected && styles.thumbCardSelected]}
                    onPress={() => setSelectedPhotoIndex(idx)}
                  >
                    <Image source={{ uri: photo.uri }} style={styles.thumbImage} />
                    {idx === 0 && (
                      <View style={styles.coverBadge}>
                        <Text style={styles.coverBadgeText}>Cover</Text>
                      </View>
                    )}
                  </Pressable>

                  {capturedPhotos.length > 1 && (
                    <Pressable
                      style={styles.deletePhotoBtn}
                      onPress={() => handleRemovePhoto(idx)}
                    >
                      <MaterialCommunityIcons name="close" size={14} color="#FFFFFF" />
                    </Pressable>
                  )}
                </View>
              );
            })}

            {capturedPhotos.length < 4 && (
              <Pressable
                style={({ pressed }) => [styles.addSlotBtn, pressed && styles.pressedState]}
                onPress={() => handleChoosePhotos('library')}
              >
                <MaterialCommunityIcons name="camera-plus-outline" size={26} color={COLORS.primary} />
                <Text style={styles.addSlotText}>+ Slot</Text>
                <Text style={styles.addSlotSub}>अजून जोडा</Text>
              </Pressable>
            )}
          </ScrollView>
        </View>

        {/* Artisan Photography Guidance Tips */}
        <View style={styles.tipsCard}>
          <View style={styles.tipsIconContainer}>
            <MaterialCommunityIcons name="lightbulb-on-outline" size={22} color={COLORS.tertiary} />
          </View>
          <View style={styles.tipsTextContainer}>
            <Text style={styles.tipsTitle}>Tips for Great Craft Photos (उत्तम फोटोसाठी सूचना)</Text>
            <Text style={styles.tipsDesc}>
              • Use natural outdoor daylight without harsh glare.{'\n'}
              • Keep on clean plain fabric or rustic ground.{'\n'}
              • Capture close-up weave texture and full piece.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Navigation Dock */}
      <View style={styles.bottomDock}>
        <Pressable
          accessibilityRole="button"
          disabled={!capturedPhotos.length || isPickingPhoto}
          style={({ pressed }) => [
            styles.nextBtn,
            pressed && styles.pressedScale,
            (!capturedPhotos.length || isPickingPhoto) && styles.captureBtnDisabled,
          ]}
          onPress={handleProceedToVoice}
        >
          <View style={styles.nextBtnContent}>
            <Text style={styles.nextBtnText}>Next: Voice Story</Text>
            <Text style={styles.nextBtnSub}>पुढे जा (आवाज रेकॉर्ड करा)</Text>
          </View>
          <View style={styles.nextBtnIconCircle}>
            <MaterialCommunityIcons name="arrow-right" size={22} color={COLORS.primary} />
          </View>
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
  emptyPhotoDot: {
    backgroundColor: COLORS.error,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#C1EBDF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  captureBtnDisabled: {
    opacity: 0.65,
  },
  langText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  libraryBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    marginTop: 10,
  },
  libraryBtnText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  photoError: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 8,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 110,
  },
  stepBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  stepPillActive: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(159, 60, 22, 0.2)',
  },
  stepPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  viewfinderCard: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#1E140F',
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 6,
  },
  viewfinderImage: {
    width: '100%',
    height: '100%',
  },
  emptyViewfinder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  viewfinderHeaderOverlay: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  readyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(30, 20, 15, 0.65)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
  },
  readyText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  cornerBracket: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#FFFFFF',
    zIndex: 8,
  },
  cornerTopLeft: {
    top: 20,
    left: 20,
    borderTopWidth: 3.5,
    borderLeftWidth: 3.5,
    borderTopLeftRadius: 8,
  },
  cornerTopRight: {
    top: 20,
    right: 20,
    borderTopWidth: 3.5,
    borderRightWidth: 3.5,
    borderTopRightRadius: 8,
  },
  cornerBottomLeft: {
    bottom: 20,
    left: 20,
    borderBottomWidth: 3.5,
    borderLeftWidth: 3.5,
    borderBottomLeftRadius: 8,
  },
  cornerBottomRight: {
    bottom: 20,
    right: 20,
    borderBottomWidth: 3.5,
    borderRightWidth: 3.5,
    borderBottomRightRadius: 8,
  },
  centerTargetContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9,
  },
  placeNoticePill: {
    backgroundColor: 'rgba(28, 18, 12, 0.72)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  placeNoticeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  placeNoticeSub: {
    color: '#FFDDB4',
    fontSize: 11,
    fontWeight: '500',
  },
  captureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.primary,
    height: 58,
    borderRadius: 30,
    marginTop: 18,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 5,
  },
  captureBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  marathiBtnPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  marathiBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  thumbnailSection: {
    marginTop: 22,
  },
  thumbnailHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  thumbnailTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  thumbnailSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  thumbnailList: {
    gap: 12,
    paddingVertical: 4,
  },
  thumbWrapper: {
    position: 'relative',
  },
  thumbCard: {
    width: 82,
    height: 82,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FFEADF',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbCardSelected: {
    borderColor: COLORS.primary,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  coverBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    backgroundColor: 'rgba(37, 25, 17, 0.85)',
    paddingVertical: 2,
    borderRadius: 6,
    alignItems: 'center',
  },
  coverBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  deletePhotoBtn: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    zIndex: 10,
  },
  addSlotBtn: {
    width: 82,
    height: 82,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(255, 237, 228, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  addSlotText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  addSlotSub: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  tipsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF1EA',
    borderRadius: 18,
    padding: 14,
    marginTop: 20,
    gap: 12,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#FCE3D6',
  },
  tipsIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFDDB4',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  tipsTextContainer: {
    flex: 1,
  },
  tipsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  tipsDesc: {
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
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 28,
    paddingLeft: 22,
    paddingRight: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 5,
  },
  nextBtnContent: {
    flexDirection: 'column',
  },
  nextBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  nextBtnSub: {
    fontSize: 11,
    fontWeight: '500',
    color: '#FFDDB4',
  },
  nextBtnIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  pressedState: {
    opacity: 0.7,
  },
});

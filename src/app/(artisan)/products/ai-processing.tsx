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
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';
import {
  parseProductPhotos,
  parseProductRecording,
} from '@/lib/product-media';

export default function AiProcessingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    photos?: string | string[];
    recording?: string | string[];
  }>();
  const { photos, error: photosError } = parseProductPhotos(params.photos);
  const { recording, error: recordingError } = parseProductRecording(params.recording);
  const mediaError = photosError || recordingError;
  const formatDuration = (seconds: number) =>
    `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60)
      .toString()
      .padStart(2, '0')}`;

  const handleManualProceed = () => {
    if (mediaError || !recording) return;
    router.push({
      pathname: '/products/review',
      params: {
        photos: JSON.stringify(photos),
        recording: JSON.stringify(recording),
      },
    } as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Add Craft Product"
        subtitle="पायरी ३: फोटो आणि आवाज तयार आहेत"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
        rightAction={
          <View style={styles.headerRightActions}>
            <MaterialCommunityIcons name="auto-fix" size={18} color={COLORS.tertiary} />
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Warm Tactile Product Spotlight */}
        <View style={styles.spotlightContainer}>
          <View style={styles.ambientSpotlightGlow} />

          {/* Squircle Photo Container (24px radius) */}
          <View style={styles.squirclePhotoFrame}>
            {photos[0] ? (
              <Image
                source={{ uri: photos[0].uri }}
                style={styles.spotlightImage}
                resizeMode="cover"
              />
            ) : (
              <MaterialCommunityIcons name="image-off-outline" size={44} color={COLORS.primary} />
            )}
            {/* Audio Wave Crest Badge */}
            <View style={styles.recordedBadge}>
              <MaterialCommunityIcons name="microphone" size={15} color={COLORS.primary} />
              <Text style={styles.recordedText}>
                {recording ? `Voice ${formatDuration(recording.durationSeconds)}` : 'No recording'}
              </Text>
            </View>
          </View>

          {/* Cultural Torana Sparkle Emblem */}
          <View style={styles.sparkleTagPill}>
            <MaterialCommunityIcons name="check-circle-outline" size={15} color={COLORS.tertiary} />
            <Text style={styles.sparkleTagText}>Media capture complete</Text>
          </View>
        </View>

        {/* Editorial Calming Header */}
        <View style={styles.calmHeaderWrap}>
          <Text style={styles.calmTitle}>Your media is ready</Text>
          <Text style={styles.calmSubtitle}>
            Your photos and voice recording are ready for the product draft flow.
          </Text>
          <Text style={styles.calmSubtitleMarathi}>
            AI listing generation is not connected yet. Your media stays on this device.
          </Text>
        </View>

        {/* Media status */}
        <View style={styles.timelineCard}>
          <View style={styles.timelineItem}>
            <View style={styles.checkCircle}>
              <MaterialCommunityIcons name="check" size={20} color={COLORS.secondary} />
            </View>
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>Product photos selected</Text>
              <Text style={styles.timelineSubtitle}>{photos.length} local photo(s) ready</Text>
            </View>
          </View>

          <View style={styles.connectorLineComplete} />

          <View style={styles.timelineItem}>
            <View style={styles.checkCircle}>
              <MaterialCommunityIcons name="check" size={20} color={COLORS.secondary} />
            </View>
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>Voice story recorded</Text>
              <Text style={styles.timelineSubtitle}>
                {recording ? `${formatDuration(recording.durationSeconds)} • ${recording.mimeType}` : ''}
              </Text>
            </View>
          </View>

          <View style={styles.connectorLineUpcoming} />

          <View style={styles.timelineItem}>
            <View style={styles.upcomingCircle}>
              <MaterialCommunityIcons name="checkbox-blank-circle-outline" size={18} color="#8A726A" />
            </View>
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>AI listing generation</Text>
              <Text style={styles.timelineSubtitle}>Not connected yet</Text>
            </View>
          </View>
        </View>

        {/* Calm Reassurance Floating Box */}
        <View style={styles.reassuranceCard}>
          <View style={styles.reassuranceLeafWrap}>
            <MaterialCommunityIcons name="leaf" size={20} color={COLORS.tertiary} />
          </View>
          <View style={styles.reassuranceTextWrap}>
            <Text style={styles.reassuranceTitle}>No upload has happened.</Text>
            <Text style={styles.reassuranceDesc}>
              Review is a prototype. Media remains local and will need to be saved with the product later.
            </Text>
          </View>
        </View>

        {!!mediaError && (
          <Text accessibilityRole="alert" style={styles.mediaErrorText}>
            {mediaError}
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          disabled={!!mediaError || !recording}
          style={({ pressed }) => [
            styles.manualProceedBtn,
            pressed && styles.pressedScale,
            (!!mediaError || !recording) && styles.disabledButton,
          ]}
          onPress={handleManualProceed}
        >
          <Text style={styles.manualProceedText}>Continue to review prototype</Text>
          <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerRightActions: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFDDB4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  spotlightContainer: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 20,
  },
  ambientSpotlightGlow: {
    position: 'absolute',
    top: -16,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(193, 235, 223, 0.45)',
    zIndex: -1,
  },
  squirclePhotoFrame: {
    width: 176,
    height: 176,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#FFEADF',
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 6,
  },
  spotlightImage: {
    width: '100%',
    height: '100%',
  },
  recordedBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  recordedText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  sparkleTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#FFEADF',
    marginTop: 12,
  },
  sparkleTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.tertiary,
    letterSpacing: 0.3,
  },
  calmHeaderWrap: {
    alignItems: 'center',
    textAlign: 'center',
    marginBottom: 22,
    maxWidth: 320,
  },
  calmTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
    marginBottom: 6,
  },
  calmSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  calmSubtitleMarathi: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 3,
    fontStyle: 'italic',
  },
  timelineCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 3,
    marginBottom: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  checkCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#BEE8DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSpinnerWrap: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  upcomingCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FCE3D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineItemContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  textPrimaryActive: {
    color: COLORS.primary,
  },
  timelineSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 2,
  },
  connectorLineComplete: {
    width: 2,
    height: 18,
    backgroundColor: '#BEE8DC',
    marginLeft: 17,
    marginVertical: 4,
  },
  connectorLineActive: {
    width: 2,
    height: 18,
    backgroundColor: COLORS.primarySoft,
    marginLeft: 17,
    marginVertical: 4,
  },
  connectorLineUpcoming: {
    width: 2,
    height: 18,
    backgroundColor: '#FCE3D6',
    marginLeft: 17,
    marginVertical: 4,
  },
  opacityFaded: {
    opacity: 0.5,
  },
  reassuranceCard: {
    width: '100%',
    backgroundColor: '#FFF1EA',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  reassuranceLeafWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFDDB4',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  reassuranceTextWrap: {
    flex: 1,
  },
  reassuranceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  reassuranceDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },
  voiceAssistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: '#FFEADF',
    marginBottom: 16,
  },
  voiceAssistBtnActive: {
    backgroundColor: '#BEE8DC',
  },
  voiceAssistText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  manualProceedBtn: {
    width: '100%',
    height: 54,
    borderRadius: 27,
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
  manualProceedText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  mediaErrorText: {
    width: '100%',
    color: COLORS.error,
    backgroundColor: '#FFF1EA',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
  },
  disabledButton: {
    opacity: 0.5,
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
  pressedState: {
    opacity: 0.7,
  },
});

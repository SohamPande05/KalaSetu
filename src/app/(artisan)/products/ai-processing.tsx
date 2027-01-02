import React, { useEffect, useState } from 'react';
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
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';
import {
  digitalizeProduct,
  getVoiceLanguageLabel,
  normalizeVoiceLanguageCode,
  type ProductDraft,
} from '@/lib/digitalize';
import {
  parseProductPhotos,
  parseProductRecording,
} from '@/lib/product-media';

type ProcessingStatus = 'loading' | 'success' | 'error';

export default function AiProcessingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    photos?: string | string[];
    recording?: string | string[];
    languageCode?: string | string[];
  }>();
  const { photos, error: photosError } = parseProductPhotos(params.photos);
  const { recording, error: recordingError } = parseProductRecording(params.recording);
  const languageCode = normalizeVoiceLanguageCode(params.languageCode);
  const mediaError = photosError || recordingError;
  const coverPhoto = photos[0];

  const [status, setStatus] = useState<ProcessingStatus>(mediaError ? 'error' : 'loading');
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [errorMessage, setErrorMessage] = useState(mediaError ?? '');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (mediaError || !coverPhoto || !recording) {
      setStatus('error');
      setErrorMessage(mediaError || 'Missing product photo or voice recording.');
      return;
    }

    const controller = new AbortController();
    let active = true;

    setStatus('loading');
    setDraft(null);
    setErrorMessage('');

    void digitalizeProduct({
      photo: coverPhoto,
      recording,
      languageCode,
      signal: controller.signal,
    })
      .then((generatedDraft) => {
        if (!active) return;
        setDraft(generatedDraft);
        setStatus('success');
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;
        setStatus('error');
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Could not generate your product draft. Please try again.'
        );
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt, coverPhoto?.uri, languageCode, mediaError, recording?.uri]);

  const formatDuration = (seconds: number) =>
    `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60)
      .toString()
      .padStart(2, '0')}`;

  const handleRetry = () => {
    if (mediaError) return;
    setAttempt((count) => count + 1);
  };

  const handleProceedToReview = () => {
    if (!draft || !recording || mediaError) return;
    router.push({
      pathname: '/products/review',
      params: {
        photos: JSON.stringify(photos),
        recording: JSON.stringify(recording),
        languageCode,
        draft: JSON.stringify(draft),
      },
    } as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <DetailHeader
        title="Add Craft Product"
        subtitle="पायरी ३: AI ड्राफ्ट तयार करत आहे"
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
        <View style={styles.spotlightContainer}>
          <View style={styles.ambientSpotlightGlow} />

          <View style={styles.squirclePhotoFrame}>
            {coverPhoto ? (
              <Image
                source={{ uri: coverPhoto.uri }}
                style={styles.spotlightImage}
                contentFit="cover"
              />
            ) : (
              <MaterialCommunityIcons name="image-off-outline" size={44} color={COLORS.primary} />
            )}
            <View style={styles.recordedBadge}>
              <MaterialCommunityIcons name="microphone" size={15} color={COLORS.primary} />
              <Text style={styles.recordedText}>
                {recording ? `Voice ${formatDuration(recording.durationSeconds)}` : 'No recording'}
              </Text>
            </View>
          </View>

          <View style={styles.sparkleTagPill}>
            <MaterialCommunityIcons
              name={
                status === 'success'
                  ? 'check-circle-outline'
                  : status === 'error'
                    ? 'alert-circle-outline'
                    : 'auto-fix'
              }
              size={15}
              color={status === 'error' ? COLORS.error : COLORS.tertiary}
            />
            <Text
              style={[
                styles.sparkleTagText,
                status === 'error' && { color: COLORS.error },
              ]}
            >
              {status === 'success'
                ? 'AI draft ready'
                : status === 'error'
                  ? 'Draft generation failed'
                  : 'Creating your AI draft…'}
            </Text>
          </View>
        </View>

        <View style={styles.calmHeaderWrap}>
          <Text style={styles.calmTitle}>
            {status === 'success'
              ? 'Your draft is ready to review'
              : status === 'error'
                ? 'Could not create the draft'
                : 'Understanding your craft'}
          </Text>
          <Text style={styles.calmSubtitle}>
            {status === 'success'
              ? 'Sarvam transcribed your voice and Gemini created a factual draft from your photo and words.'
              : status === 'error'
                ? 'No draft was saved or fabricated. Fix the issue below and try again.'
                : `Transcribing in ${getVoiceLanguageLabel(languageCode)} and building your product listing…`}
          </Text>
        </View>

        <View style={styles.timelineCard}>
          <View style={styles.timelineItem}>
            <View style={mediaError ? styles.errorCircle : styles.checkCircle}>
              <MaterialCommunityIcons
                name={mediaError ? 'close' : 'check'}
                size={20}
                color={mediaError ? COLORS.error : COLORS.secondary}
              />
            </View>
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>Photo and voice story</Text>
              <Text style={styles.timelineSubtitle}>
                {mediaError
                  ? mediaError
                  : `${photos.length} photo(s) • ${recording ? formatDuration(recording.durationSeconds) : ''}`}
              </Text>
            </View>
          </View>

          <View
            style={status === 'error' ? styles.connectorLineUpcoming : styles.connectorLineComplete}
          />

          <View style={styles.timelineItem}>
            {status === 'loading' ? (
              <View style={styles.activeSpinnerWrap}>
                <ActivityIndicator color={COLORS.primary} />
              </View>
            ) : status === 'success' ? (
              <View style={styles.checkCircle}>
                <MaterialCommunityIcons name="check" size={20} color={COLORS.secondary} />
              </View>
            ) : (
              <View style={styles.errorCircle}>
                <MaterialCommunityIcons name="alert-outline" size={20} color={COLORS.error} />
              </View>
            )}
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>Sarvam transcription + Gemini draft</Text>
              <Text style={styles.timelineSubtitle}>
                {status === 'loading'
                  ? 'Sending securely to your KalaSetu backend…'
                  : status === 'success'
                    ? `Detected language: ${draft?.detected_language || languageCode}`
                    : 'Request failed — retry below'}
              </Text>
            </View>
          </View>

          <View style={styles.connectorLineUpcoming} />

          <View style={styles.timelineItem}>
            <View style={status === 'success' ? styles.checkCircle : styles.upcomingCircle}>
              <MaterialCommunityIcons
                name={status === 'success' ? 'pencil-outline' : 'checkbox-blank-circle-outline'}
                size={18}
                color={status === 'success' ? COLORS.secondary : '#8A726A'}
              />
            </View>
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>Artisan review & edits</Text>
              <Text style={styles.timelineSubtitle}>
                {status === 'success'
                  ? 'Ready — nothing is published until you approve'
                  : 'Waiting for AI draft'}
              </Text>
            </View>
          </View>
        </View>

        {status === 'success' && draft && (
          <View style={styles.transcriptCard}>
            <Text style={styles.transcriptLabel}>TRANSCRIPT (SARVAM)</Text>
            <Text style={styles.transcriptBody}>“{draft.transcript}”</Text>
            <Text style={styles.draftTitlePreview}>{draft.title}</Text>
            {!!draft.title_native && (
              <Text style={styles.draftNativePreview}>{draft.title_native}</Text>
            )}
          </View>
        )}

        {status === 'error' && !!errorMessage && (
          <Text accessibilityRole="alert" style={styles.mediaErrorText}>
            {errorMessage}
          </Text>
        )}

        {status === 'success' && draft && (
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressedScale]}
            onPress={handleProceedToReview}
          >
            <Text style={styles.primaryBtnText}>Review & edit draft</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />
          </Pressable>
        )}

        {status === 'error' && (
          <View style={styles.errorActions}>
            {!mediaError && (
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressedScale]}
                onPress={handleRetry}
              >
                <MaterialCommunityIcons name="refresh" size={20} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>Retry AI draft</Text>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressedState]}
              onPress={() => router.back()}
            >
              <Text style={styles.secondaryBtnText}>Go back</Text>
            </Pressable>
          </View>
        )}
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
    alignItems: 'center',
    justifyContent: 'center',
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
    marginBottom: 22,
    maxWidth: 340,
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
  errorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSpinnerWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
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
  timelineSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  connectorLineComplete: {
    width: 2,
    height: 18,
    backgroundColor: '#BEE8DC',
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
  transcriptCard: {
    width: '100%',
    backgroundColor: '#FFF1EA',
    borderRadius: 20,
    padding: 16,
    gap: 6,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  transcriptLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.7,
  },
  transcriptBody: {
    fontSize: 14,
    fontStyle: 'italic',
    color: COLORS.text,
    lineHeight: 20,
  },
  draftTitlePreview: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 6,
  },
  draftNativePreview: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  mediaErrorText: {
    width: '100%',
    color: COLORS.error,
    backgroundColor: COLORS.errorSoft,
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 16,
  },
  errorActions: {
    width: '100%',
    gap: 10,
  },
  primaryBtn: {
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
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 15,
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

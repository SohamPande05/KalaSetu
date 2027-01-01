import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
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
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { File } from 'expo-file-system';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';
import {
  getVoiceLanguageLabel,
  SUPPORTED_VOICE_LANGUAGES,
} from '@/lib/digitalize';
import {
  MAX_PRODUCT_AUDIO_BYTES,
  MAX_PRODUCT_AUDIO_SECONDS,
  parseProductPhotos,
  type ProductRecordingAsset,
} from '@/lib/product-media';

const GUIDED_PROMPTS = [
  {
    id: 1,
    icon: 'package-variant-closed',
    question: '1. What is it?',
    marathi: 'उदा. बांबूचा टोपला (Bamboo basket)',
  },
  {
    id: 2,
    icon: 'tree-outline',
    question: '2. What is it made from?',
    marathi: 'उदा. बांबू (Bamboo strips)',
  },
  {
    id: 3,
    icon: 'hammer-wrench',
    question: '3. How did you make it?',
    marathi: 'उदा. २ दिवस विणकाम (2 days weaving)',
  },
];

export default function VoiceRecordScreen() {
  const router = useRouter();
  const { photos: photosParam } = useLocalSearchParams<{ photos?: string | string[] }>();
  const { photos, error: photosError } = parseProductPhotos(photosParam);
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder, 250);
  const [languageCode, setLanguageCode] = useState('mr-IN');
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [recordingMimeType, setRecordingMimeType] = useState<ProductRecordingAsset['mimeType']>(
    Platform.OS === 'web' ? 'audio/webm' : 'audio/mp4'
  );
  const [recordingFileSize, setRecordingFileSize] = useState(0);
  const [recordingDurationSeconds, setRecordingDurationSeconds] = useState(0);
  const [isPreparing, setIsPreparing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const isStopping = useRef(false);
  const handedOffRef = useRef(false);
  const latestRecordingUriRef = useRef<string | null>(null);
  const audioPlayer = useAudioPlayer(recordingUri);
  const audioPlayerStatus = useAudioPlayerStatus(audioPlayer);

  useEffect(() => {
    latestRecordingUriRef.current = recordingUri;
  }, [recordingUri]);

  const discardLocalRecording = useCallback((uri: string) => {
    try {
      if (uri.startsWith('blob:')) {
        URL.revokeObjectURL(uri);
        return;
      }

      const file = new File(uri);
      if (file.exists) file.delete();
    } catch {
      // Best-effort cleanup for local cache files.
    }
  }, []);

  useEffect(() => {
    return () => {
      if (!handedOffRef.current && latestRecordingUriRef.current) {
        discardLocalRecording(latestRecordingUriRef.current);
      }
    };
  }, [discardLocalRecording]);

  const startRecording = async () => {
    setErrorMessage('');
    setIsPreparing(true);
    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage('Allow microphone access to record your product story.');
        return;
      }

      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await audioRecorder.prepareToRecordAsync(RecordingPresets.HIGH_QUALITY);
      audioRecorder.record();
      setRecordingUri(null);
      setRecordingFileSize(0);
      setRecordingDurationSeconds(0);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not start the audio recording.'
      );
    } finally {
      setIsPreparing(false);
    }
  };

  const stopRecording = useCallback(async () => {
    if (isStopping.current) return;
    isStopping.current = true;
    setErrorMessage('');
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri;
      if (!uri) {
        setErrorMessage('The recording could not be saved. Please record it again.');
        return;
      }
      const durationSeconds = Math.ceil(recorderState.durationMillis / 1000);
      if (durationSeconds <= 0) {
        discardLocalRecording(uri);
        setErrorMessage('Record at least one second of audio before continuing.');
        return;
      }

      let fileSize: number | null = null;
      let detectedMimeType: ProductRecordingAsset['mimeType'] =
        Platform.OS === 'web' ? 'audio/webm' : 'audio/mp4';

      if (Platform.OS === 'web') {
        const blob = await fetch(uri).then(async (response) => {
          if (!response.ok) throw new Error('Could not read the recorded audio.');
          return response.blob();
        });
        fileSize = blob.size;
        const normalizedType = blob.type.split(';', 1)[0].trim().toLowerCase();
        if (normalizedType === 'audio/mp4' || normalizedType === 'video/mp4') {
          detectedMimeType = 'audio/mp4';
        } else {
          detectedMimeType = 'audio/webm';
        }
      } else {
        fileSize = new File(uri).size;
        detectedMimeType = 'audio/mp4';
      }
      if (fileSize === null || fileSize <= 0) {
        discardLocalRecording(uri);
        setErrorMessage('Could not read the recording size. Please record it again.');
        return;
      }
      if (fileSize > MAX_PRODUCT_AUDIO_BYTES) {
        discardLocalRecording(uri);
        setErrorMessage('The recording exceeds the 10 MB limit. Please record a shorter clip.');
        return;
      }

      setRecordingUri(uri);
      setRecordingMimeType(detectedMimeType);
      setRecordingFileSize(fileSize);
      setRecordingDurationSeconds(
        Math.min(MAX_PRODUCT_AUDIO_SECONDS, durationSeconds)
      );
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not finish the audio recording.'
      );
    } finally {
      isStopping.current = false;
    }
  }, [audioRecorder, recorderState.durationMillis]);

  useEffect(() => {
    if (
      recorderState.isRecording &&
      recorderState.durationMillis >= MAX_PRODUCT_AUDIO_SECONDS * 1000
    ) {
      const timeout = setTimeout(() => void stopRecording(), 0);
      return () => clearTimeout(timeout);
    }
  }, [recorderState.durationMillis, recorderState.isRecording, stopRecording]);

  const handleRetake = async () => {
    if (recordingUri) {
      try {
        audioPlayer.pause();
        discardLocalRecording(recordingUri);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : 'Could not remove the previous recording.'
        );
        return;
      }
    }
    setRecordingUri(null);
    setRecordingFileSize(0);
    setRecordingDurationSeconds(0);
    await startRecording();
  };

  const handleTogglePlayback = async () => {
    setErrorMessage('');
    try {
      if (audioPlayerStatus.playing) {
        audioPlayer.pause();
      } else {
        if (audioPlayerStatus.didJustFinish) await audioPlayer.seekTo(0);
        audioPlayer.play();
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not play the recorded audio.'
      );
    }
  };

  const handleBack = async () => {
    try {
      if (recorderState.isRecording) await audioRecorder.stop();
      audioPlayer.pause();
      const uri = recordingUri || audioRecorder.uri;
      if (uri) discardLocalRecording(uri);
      router.back();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not discard the recording.');
    }
  };

  const handleUseRecording = () => {
    if (!recordingUri || !photos.length || photosError) {
      setErrorMessage(photosError || 'Record and review your product story before continuing.');
      return;
    }

    const recording: ProductRecordingAsset = {
      uri: recordingUri,
      mimeType: recordingMimeType,
      durationSeconds: recordingDurationSeconds,
      fileSize: recordingFileSize,
    };
    handedOffRef.current = true;
    router.push({
      pathname: '/products/ai-processing',
      params: {
        photos: JSON.stringify(photos),
        recording: JSON.stringify(recording),
        languageCode,
      },
    } as any);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remaining = sec % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <DetailHeader
        title="Add Craft Product"
        subtitle="पायरी २: उत्पादनाचे वर्णन बोला"
        leftIconName="arrow-left"
        onLeftPress={() => void handleBack()}
        rightAction={
          <View style={styles.headerMicIndicator}>
            <MaterialCommunityIcons name="microphone" size={18} color={COLORS.primary} />
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Language & Introduction Bento Header */}
        <View style={styles.introSection}>
          <View style={styles.introTopRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose speaking language"
              style={({ pressed }) => [styles.langPill, pressed && styles.pressedState]}
              onPress={() => setLanguageModalVisible(true)}
            >
              <MaterialCommunityIcons name="translate" size={18} color={COLORS.primary} />
              <Text style={styles.langPillText}>{getVoiceLanguageLabel(languageCode)}</Text>
              <MaterialCommunityIcons name="chevron-down" size={18} color={COLORS.textSecondary} />
            </Pressable>

            <View style={styles.liveAssistantBadge}>
              <View style={styles.livePingDot} />
              <Text style={styles.liveBadgeText}>Voice story capture</Text>
            </View>
          </View>

          <View style={styles.introHeadingWrap}>
            <Text style={styles.headingTitle}>Tell us about your product</Text>
            <Text style={styles.headingSub}>Speak in the language you are comfortable with.</Text>
          </View>
        </View>

        {/* Active Recording Centerpiece (Bento Elevation) */}
        <View style={styles.recordingCenterpiece}>
          {/* Ambient craft glow circles */}
          <View style={styles.ambientGlowTopRight} />
          <View style={styles.ambientGlowBottomLeft} />

          {/* Status Badge */}
          <View style={styles.statusBadge}>
            <View
              style={[
                styles.pulsingRedDot,
                {
                  backgroundColor: recorderState.isRecording ? COLORS.error : '#8A726A',
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color: recorderState.isRecording
                    ? COLORS.error
                    : COLORS.textSecondary,
                },
              ]}
            >
              {recorderState.isRecording
                ? 'Recording... / रेकॉर्ड होत आहे...'
                : recordingUri
                  ? 'Recording ready to review'
                  : 'Ready when you are'}
            </Text>
          </View>

          {/* Central Terracotta Mic with Soundwave Radiance */}
          <View style={styles.micCenterArea}>
            {recorderState.isRecording && (
              <>
                <View style={[styles.soundwaveOuterRing, { opacity: 0.35 }]} />
                <View style={[styles.soundwaveInnerRing, { opacity: 0.55 }]} />
              </>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.micCoreButton,
                pressed && styles.pressedScale,
              ]}
              onPress={() =>
                recorderState.isRecording
                  ? void stopRecording()
                  : recordingUri
                    ? void handleRetake()
                    : void startRecording()
              }
              disabled={isPreparing}
            >
              <MaterialCommunityIcons
                name={recorderState.isRecording ? 'microphone' : 'microphone-off'}
                size={42}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          {/* Recording status */}
          <View style={styles.waveformContainer}>
            <Text style={styles.timerClarityText}>
              {recorderState.isRecording ? 'Microphone is recording' : 'Recording is not active'}
            </Text>
          </View>

          {/* Timer & Clarity */}
          <Text style={styles.timerClarityText}>
            {formatTimer(Math.floor(recorderState.durationMillis / 1000))} • Max 02:00
          </Text>
        </View>

        {!!(photosError || errorMessage) && (
          <Text accessibilityRole="alert" style={styles.errorText}>
            {photosError || errorMessage}
          </Text>
        )}

        {/* Recording review */}
        <View style={styles.transcriptionCard}>
          <View style={styles.transcriptionHeader}>
            <View style={styles.transcriptionTitleWrap}>
              <MaterialCommunityIcons name="check-circle-outline" size={18} color={COLORS.primary} />
              <Text style={styles.transcriptionTag}>YOUR PRODUCT STORY</Text>
            </View>
          </View>

          <Text style={styles.transcriptionQuote}>
            {recordingUri
              ? `Recording ready (${formatTimer(recordingDurationSeconds)}). Play it back, retake it, or continue.`
              : 'Your recording stays on this device while you review it. It will be kept with the product after it is saved.'}
          </Text>

          <View style={styles.transcriptionFooter}>
            <Text style={styles.marathiTranscription}>Maximum 2 minutes • 10 MB</Text>
            {!!recordingUri && (
              <Text style={styles.marathiTranscription}>
                {(recordingFileSize / (1024 * 1024)).toFixed(1)} MB
              </Text>
            )}
          </View>
        </View>

        {/* Guided Prompts Section */}
        <View style={styles.promptsSection}>
          <View style={styles.promptsHeader}>
            <Text style={styles.promptsTitle}>Tell us what you made</Text>
            <Text style={styles.promptsSubtitle}>Ideas you can mention</Text>
          </View>

          <View style={styles.promptsList}>
            {GUIDED_PROMPTS.map((prompt) => (
              <View key={prompt.id} style={styles.promptCard}>
                <View style={styles.promptLeft}>
                  <View style={styles.promptIconCircle}>
                    <MaterialCommunityIcons
                      name={prompt.icon as any}
                      size={20}
                      color={COLORS.primary}
                    />
                  </View>
                  <View style={styles.promptTextWrap}>
                    <Text style={styles.promptQuestion}>{prompt.question}</Text>
                    <Text style={styles.promptMarathi}>{prompt.marathi}</Text>
                  </View>
                </View>

                <MaterialCommunityIcons name="lightbulb-outline" size={18} color={COLORS.primary} />
              </View>
            ))}
          </View>
        </View>

        {/* Product Preview Media Pill */}
        <View style={styles.productPreviewPill}>
          {photos[0] ? (
            <Image source={{ uri: photos[0].uri }} style={styles.previewThumb} />
          ) : (
            <View style={styles.previewThumbPlaceholder}>
              <MaterialCommunityIcons name="image-off-outline" size={20} color={COLORS.textMuted} />
            </View>
          )}
          <View style={styles.previewMeta}>
            <Text style={styles.previewReadyTag}>
              {photos.length} product photo{photos.length === 1 ? '' : 's'} selected
            </Text>
            <Text numberOfLines={1} style={styles.previewCraftName}>
              {photos[0]?.fileName || 'Product photos'}
            </Text>
            <Text style={styles.previewCapturedTag}>Media stays on this device until saved</Text>
          </View>
          <View style={styles.previewSparkleIcon}>
            <MaterialCommunityIcons name="auto-fix" size={20} color={COLORS.secondary} />
          </View>
        </View>

        {/* Action Controls */}
        <View style={styles.actionsSection}>
          {/* Primary Stop / Complete Button */}
          <Pressable
            accessibilityRole="button"
            disabled={isPreparing}
            style={({ pressed }) => [
              styles.stopRecordBtn,
              pressed && styles.pressedScale,
              isPreparing && styles.disabledButton,
            ]}
            onPress={() =>
              recorderState.isRecording
                ? void stopRecording()
                : recordingUri
                  ? void handleRetake()
                  : void startRecording()
            }
          >
            {isPreparing ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <MaterialCommunityIcons
                  name={recorderState.isRecording ? 'stop-circle' : 'microphone'}
                  size={24}
                  color="#FFFFFF"
                />
                <Text style={styles.stopRecordBtnText}>
                  {recorderState.isRecording
                    ? 'Stop Recording (थांबवा)'
                    : recordingUri
                      ? 'Record Again'
                      : 'Start Recording'}
                </Text>
              </>
            )}
          </Pressable>

          {!!recordingUri && (
            <View style={styles.secondaryActionGrid}>
              <Pressable
                style={({ pressed }) => [styles.useRecordBtn, pressed && styles.pressedScale]}
                onPress={() => void handleTogglePlayback()}
              >
                <MaterialCommunityIcons
                  name={audioPlayerStatus.playing ? 'pause' : 'play'}
                  size={20}
                  color="#FFFFFF"
                />
                <Text style={styles.useRecordText}>
                  {audioPlayerStatus.playing ? 'Pause' : 'Play recording'}
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [styles.recordAgainBtn, pressed && styles.pressedState]}
                onPress={() => void handleRetake()}
              >
                <MaterialCommunityIcons name="replay" size={20} color={COLORS.textSecondary} />
                <Text style={styles.recordAgainText}>Retake</Text>
              </Pressable>
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            disabled={!recordingUri || !!photosError || isPreparing || recorderState.isRecording}
            style={({ pressed }) => [
              styles.continueButton,
              pressed && styles.pressedScale,
              (!recordingUri || !!photosError || isPreparing || recorderState.isRecording) &&
                styles.disabledButton,
            ]}
            onPress={handleUseRecording}
          >
            <MaterialCommunityIcons name="check" size={20} color="#FFFFFF" />
            <Text style={styles.useRecordText}>Use Recording</Text>
          </Pressable>

          {/* Human-First Reassurance */}
          <View style={styles.reassuranceRow}>
            <MaterialCommunityIcons name="emoticon-happy-outline" size={18} color={COLORS.tertiary} />
            <Text style={styles.reassuranceText}>
              No typing needed. Speak at your own pace.
            </Text>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={languageModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <Pressable
          style={styles.languageModalOverlay}
          onPress={() => setLanguageModalVisible(false)}
        >
          <Pressable style={styles.languageModalCard} onPress={() => {}}>
            <View style={styles.languageModalHeader}>
              <Text style={styles.languageModalTitle}>Choose speaking language</Text>
              <Pressable onPress={() => setLanguageModalVisible(false)} hitSlop={8}>
                <MaterialCommunityIcons name="close" size={20} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            <FlatList
              data={SUPPORTED_VOICE_LANGUAGES}
              keyExtractor={(item) => item.code}
              style={{ maxHeight: 380 }}
              renderItem={({ item }) => {
                const active = item.code === languageCode;
                return (
                  <Pressable
                    style={[styles.languageOption, active && styles.languageOptionActive]}
                    onPress={() => {
                      setLanguageCode(item.code);
                      setLanguageModalVisible(false);
                    }}
                  >
                    <View>
                      <Text style={[styles.languageOptionNative, active && styles.languageOptionTextActive]}>
                        {item.native}
                      </Text>
                      <Text style={styles.languageOptionEnglish}>{item.english}</Text>
                    </View>
                    {active && (
                      <MaterialCommunityIcons name="check-circle" size={18} color={COLORS.primary} />
                    )}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerMicIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 16,
  },
  introSection: {
    gap: 8,
    paddingTop: 4,
  },
  introTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FCE3D6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 22,
  },
  langPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  liveAssistantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  livePingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.secondary,
  },
  liveBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  introHeadingWrap: {
    marginTop: 4,
  },
  headingTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  headingSub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  recordingCenterpiece: {
    position: 'relative',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  ambientGlowTopRight: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 181, 156, 0.25)',
  },
  ambientGlowBottomLeft: {
    position: 'absolute',
    bottom: -40,
    left: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(190, 232, 220, 0.3)',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFDAD6',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  pulsingRedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },
  micCenterArea: {
    position: 'relative',
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  soundwaveOuterRing: {
    position: 'absolute',
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: 'rgba(159, 60, 22, 0.12)',
  },
  soundwaveInnerRing: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(254, 185, 86, 0.22)',
  },
  micCoreButton: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 8,
    zIndex: 10,
  },
  waveformContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 18,
    height: 36,
    width: 220,
  },
  waveBar: {
    width: 5,
    borderRadius: 3,
  },
  timerClarityText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  transcriptionCard: {
    backgroundColor: '#FFF1EA',
    borderRadius: 20,
    padding: 16,
    gap: 8,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  transcriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  transcriptionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  transcriptionTag: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  autoSavedWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  autoSavedText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  transcriptionQuote: {
    fontSize: 16,
    fontStyle: 'italic',
    color: COLORS.text,
    lineHeight: 24,
    paddingTop: 4,
  },
  transcriptionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(222, 192, 183, 0.3)',
  },
  marathiTranscription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
  },
  speechSpeakerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFEADF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptsSection: {
    gap: 10,
  },
  promptsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promptsTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  promptsSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  promptsList: {
    gap: 8,
  },
  promptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  promptLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  promptIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FCE3D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptTextWrap: {
    flex: 1,
  },
  promptQuestion: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  promptMarathi: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  listenPromptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFEADF',
  },
  listenPromptBtnActive: {
    backgroundColor: '#C1EBDF',
  },
  listenPromptText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  productPreviewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 18,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  previewThumb: {
    width: 58,
    height: 58,
    borderRadius: 12,
  },
  previewThumbPlaceholder: {
    width: 58,
    height: 58,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFEADF',
  },
  previewMeta: {
    flex: 1,
  },
  previewReadyTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  previewCraftName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 1,
  },
  previewCapturedTag: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  previewSparkleIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#BEE8DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsSection: {
    gap: 10,
    marginTop: 6,
  },
  stopRecordBtn: {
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
  continueButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  disabledButton: {
    opacity: 0.5,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    lineHeight: 18,
    backgroundColor: '#FFF1EA',
    borderRadius: 12,
    padding: 12,
  },
  stopRecordBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryActionGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  recordAgainBtn: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFEADF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  recordAgainText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  useRecordBtn: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  useRecordText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  reassuranceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  reassuranceText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
  pressedState: {
    opacity: 0.7,
  },
  languageModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(37, 25, 17, 0.5)',
    justifyContent: 'flex-end',
  },
  languageModalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
    maxHeight: '70%',
  },
  languageModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  languageModalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  languageOptionActive: {
    backgroundColor: COLORS.primarySoft,
  },
  languageOptionNative: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  languageOptionEnglish: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  languageOptionTextActive: {
    color: COLORS.primary,
  },
});

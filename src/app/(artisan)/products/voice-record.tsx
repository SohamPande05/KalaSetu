import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Platform,
  StatusBar,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';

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

  // Recording State
  const [isRecording, setIsRecording] = useState(true);
  const [seconds, setSeconds] = useState(14);
  const [currentLanguage, setCurrentLanguage] = useState('मराठी (Marathi)');
  const [audioPromptPlaying, setAudioPromptPlaying] = useState<number | null>(null);

  // Animations
  const pulseRing1 = useRef(new Animated.Value(1)).current;
  const pulseRing2 = useRef(new Animated.Value(1)).current;

  // 9 Waveform Bars
  const barHeights = useRef(
    Array.from({ length: 9 }, () => new Animated.Value(0.3))
  ).current;

  useEffect(() => {
    let timer: any;
    if (isRecording) {
      timer = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);

      // Pulse ring animation
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseRing1, {
              toValue: 1.45,
              duration: 1000,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseRing1, {
              toValue: 1,
              duration: 1000,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(pulseRing2, {
              toValue: 1.7,
              duration: 1200,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseRing2, {
              toValue: 1,
              duration: 1200,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();

      // Audio waveform bar animations
      const barAnimations = barHeights.map((anim, i) => {
        return Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: 0.9 + Math.random() * 0.1,
              duration: 250 + (i % 3) * 90,
              useNativeDriver: false,
            }),
            Animated.timing(anim, {
              toValue: 0.2 + Math.random() * 0.15,
              duration: 250 + (i % 3) * 90,
              useNativeDriver: false,
            }),
          ])
        );
      });
      Animated.parallel(barAnimations).start();
    } else {
      pulseRing1.setValue(1);
      pulseRing2.setValue(1);
      barHeights.forEach((anim) => anim.setValue(0.25));
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRecording]);

  const toggleRecording = () => {
    setIsRecording((prev) => !prev);
  };

  const handleUseRecording = () => {
    router.push('/products/ai-processing' as any);
  };

  const handlePromptListen = (id: number) => {
    setAudioPromptPlaying(id);
    setTimeout(() => {
      setAudioPromptPlaying(null);
    }, 2000);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remaining = sec % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Add Craft Product"
        subtitle="पायरी २: उत्पादनाचे वर्णन बोला"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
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
              style={({ pressed }) => [styles.langPill, pressed && styles.pressedState]}
              onPress={() => {
                setCurrentLanguage((prev) =>
                  prev.includes('मराठी') ? 'हिंदी (Hindi)' : 'मराठी (Marathi)'
                );
              }}
            >
              <MaterialCommunityIcons name="translate" size={18} color={COLORS.primary} />
              <Text style={styles.langPillText}>{currentLanguage}</Text>
              <MaterialCommunityIcons name="chevron-down" size={18} color={COLORS.textSecondary} />
            </Pressable>

            <View style={styles.liveAssistantBadge}>
              <View style={styles.livePingDot} />
              <Text style={styles.liveBadgeText}>Live Assistant</Text>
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
                { backgroundColor: isRecording ? COLORS.error : '#8A726A' },
              ]}
            />
            <Text style={[styles.statusText, { color: isRecording ? COLORS.error : COLORS.textSecondary }]}>
              {isRecording ? 'Listening... / ऐकत आहे...' : 'Paused / थांबवले आहे'}
            </Text>
          </View>

          {/* Central Terracotta Mic with Soundwave Radiance */}
          <View style={styles.micCenterArea}>
            {isRecording && (
              <>
                <Animated.View
                  style={[
                    styles.soundwaveOuterRing,
                    { transform: [{ scale: pulseRing2 }], opacity: 0.35 },
                  ]}
                />
                <Animated.View
                  style={[
                    styles.soundwaveInnerRing,
                    { transform: [{ scale: pulseRing1 }], opacity: 0.55 },
                  ]}
                />
              </>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.micCoreButton,
                pressed && styles.pressedScale,
              ]}
              onPress={toggleRecording}
            >
              <MaterialCommunityIcons
                name={isRecording ? 'microphone' : 'microphone-off'}
                size={42}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          {/* Audio Waveform Live Visualizer */}
          <View style={styles.waveformContainer}>
            {barHeights.map((anim, idx) => {
              const isGreen = idx % 2 === 0;
              return (
                <Animated.View
                  key={`wave-${idx}`}
                  style={[
                    styles.waveBar,
                    {
                      backgroundColor: isGreen ? COLORS.secondary : COLORS.primary,
                      height: anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [6, 32],
                      }),
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Timer & Clarity */}
          <Text style={styles.timerClarityText}>
            {formatTimer(seconds)} • 100% High Clarity
          </Text>
        </View>

        {/* Real-Time Speech Live Transcription Box */}
        <View style={styles.transcriptionCard}>
          <View style={styles.transcriptionHeader}>
            <View style={styles.transcriptionTitleWrap}>
              <MaterialCommunityIcons name="waveform" size={18} color={COLORS.primary} />
              <Text style={styles.transcriptionTag}>LIVE TRANSCRIPTION</Text>
            </View>
            <View style={styles.autoSavedWrap}>
              <MaterialCommunityIcons name="check-circle" size={16} color={COLORS.secondary} />
              <Text style={styles.autoSavedText}>Auto-saved</Text>
            </View>
          </View>

          <Text style={styles.transcriptionQuote}>
            “This is a handwoven bamboo basket. I make it by hand using bamboo strips. It takes about two days to complete.”
          </Text>

          <View style={styles.transcriptionFooter}>
            <Text style={styles.marathiTranscription}>
              उदा. "हा हाताने विणलेला बांबूचा टोपला आहे..."
            </Text>
            <Pressable style={styles.speechSpeakerBtn}>
              <MaterialCommunityIcons name="volume-high" size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>
        </View>

        {/* Guided Prompts Section */}
        <View style={styles.promptsSection}>
          <View style={styles.promptsHeader}>
            <Text style={styles.promptsTitle}>Tell us what you made</Text>
            <Text style={styles.promptsSubtitle}>Tap to hear ideas</Text>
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

                <Pressable
                  style={({ pressed }) => [
                    styles.listenPromptBtn,
                    audioPromptPlaying === prompt.id && styles.listenPromptBtnActive,
                    pressed && styles.pressedState,
                  ]}
                  onPress={() => handlePromptListen(prompt.id)}
                >
                  <MaterialCommunityIcons
                    name={audioPromptPlaying === prompt.id ? 'volume-high' : 'volume-medium'}
                    size={18}
                    color={COLORS.primary}
                  />
                  <Text style={styles.listenPromptText}>
                    {audioPromptPlaying === prompt.id ? 'Playing...' : 'Listen'}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>

        {/* Product Preview Media Pill */}
        <View style={styles.productPreviewPill}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=300&auto=format&fit=crop',
            }}
            style={styles.previewThumb}
          />
          <View style={styles.previewMeta}>
            <Text style={styles.previewReadyTag}>Ready for product matching</Text>
            <Text style={styles.previewCraftName}>Bamboo Weaver Story #04</Text>
            <Text style={styles.previewCapturedTag}>Photo captured today</Text>
          </View>
          <View style={styles.previewSparkleIcon}>
            <MaterialCommunityIcons name="auto-fix" size={20} color={COLORS.secondary} />
          </View>
        </View>

        {/* Action Controls */}
        <View style={styles.actionsSection}>
          {/* Primary Stop / Complete Button */}
          <Pressable
            style={({ pressed }) => [styles.stopRecordBtn, pressed && styles.pressedScale]}
            onPress={toggleRecording}
          >
            <MaterialCommunityIcons
              name={isRecording ? 'stop-circle' : 'play-circle'}
              size={24}
              color="#FFFFFF"
            />
            <Text style={styles.stopRecordBtnText}>
              {isRecording ? 'Stop Recording (थांबवा)' : 'Resume Recording (सुरू करा)'}
            </Text>
          </Pressable>

          {/* Secondary Action Grid */}
          <View style={styles.secondaryActionGrid}>
            <Pressable
              style={({ pressed }) => [styles.recordAgainBtn, pressed && styles.pressedState]}
              onPress={() => {
                setSeconds(0);
                setIsRecording(true);
              }}
            >
              <MaterialCommunityIcons name="replay" size={20} color={COLORS.textSecondary} />
              <Text style={styles.recordAgainText}>Record Again</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.useRecordBtn, pressed && styles.pressedScale]}
              onPress={handleUseRecording}
            >
              <MaterialCommunityIcons name="check" size={20} color="#FFFFFF" />
              <Text style={styles.useRecordText}>Use Recording</Text>
            </Pressable>
          </View>

          {/* Human-First Reassurance */}
          <View style={styles.reassuranceRow}>
            <MaterialCommunityIcons name="emoticon-happy-outline" size={18} color={COLORS.tertiary} />
            <Text style={styles.reassuranceText}>
              No typing needed. Speak at your own pace.
            </Text>
          </View>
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
});

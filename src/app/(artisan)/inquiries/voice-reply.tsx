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
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';

export default function VoiceReplyScreen() {
  const router = useRouter();

  const [isRecording, setIsRecording] = useState(true);
  const [seconds, setSeconds] = useState(22);

  // Animation values
  const pulseRing1 = useRef(new Animated.Value(1)).current;
  const pulseRing2 = useRef(new Animated.Value(1)).current;
  const barHeights = useRef(
    Array.from({ length: 9 }, () => new Animated.Value(0.3))
  ).current;

  useEffect(() => {
    let timer: any;
    if (isRecording) {
      timer = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);

      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseRing1, {
              toValue: 1.45,
              duration: 900,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseRing1, {
              toValue: 1,
              duration: 900,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(pulseRing2, {
              toValue: 1.7,
              duration: 1100,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseRing2, {
              toValue: 1,
              duration: 1100,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();

      const barAnimations = barHeights.map((anim, i) =>
        Animated.loop(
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
        )
      );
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
    setIsRecording(!isRecording);
  };

  const handleAttachToQuote = () => {
    router.push('/inquiries/create-quote' as any);
  };

  const handleSendDirectReply = () => {
    router.back();
  };

  const handleConvertToFormalQuote = () => {
    router.push('/inquiries/create-quote' as any);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Voice Reply"
        subtitle="आवाजात उत्तर रेकॉर्ड करा"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Recipient Banner */}
        <View style={styles.recipientCard}>
          <View style={styles.recipientLeft}>
            <View style={styles.recipientAvatar}>
              <Text style={styles.recipientAvatarText}>P</Text>
            </View>
            <View>
              <Text style={styles.recipientName}>Replying to Pooja Sharma</Text>
              <Text style={styles.inquiryRef}>Inquiry for 50 Bamboo Baskets • Pune</Text>
            </View>
          </View>
          <View style={styles.marathiPill}>
            <Text style={styles.marathiPillText}>मराठी</Text>
          </View>
        </View>

        {/* Central Terracotta Mic Centerpiece */}
        <View style={styles.recordingCenterpiece}>
          {/* Ambient Glows */}
          <View style={styles.ambientGlowTopRight} />
          <View style={styles.ambientGlowBottomLeft} />

          {/* Status Badge */}
          <View style={styles.statusBadge}>
            <View
              style={[
                styles.pulsingDot,
                { backgroundColor: isRecording ? COLORS.error : '#8A726A' },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: isRecording ? COLORS.error : COLORS.textSecondary },
              ]}
            >
              {isRecording ? 'Recording Voice Reply... / बोलत आहे...' : 'Recording Paused'}
            </Text>
          </View>

          {/* Mic Button Area */}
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
              style={({ pressed }) => [styles.micCoreButton, pressed && styles.pressedScale]}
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
                  key={`bar-${idx}`}
                  style={[
                    styles.waveBar,
                    {
                      backgroundColor: isGreen ? COLORS.secondary : COLORS.primary,
                      height: anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [6, 34],
                      }),
                    },
                  ]}
                />
              );
            })}
          </View>

          <Text style={styles.timerClarityText}>
            {formatTimer(seconds)} • 100% High Clarity
          </Text>
        </View>

        {/* Live Speech Transcription Box */}
        <View style={styles.transcriptionCard}>
          <View style={styles.transcriptionHeader}>
            <View style={styles.transcriptionTag}>
              <MaterialCommunityIcons name="waveform" size={16} color={COLORS.primary} />
              <Text style={styles.transcriptionTagText}>LIVE SPEECH TRANSCRIPTION</Text>
            </View>
            <View style={styles.autoSavedWrap}>
              <MaterialCommunityIcons name="check-circle" size={16} color={COLORS.secondary} />
              <Text style={styles.autoSavedText}>Auto-saved</Text>
            </View>
          </View>

          <Text style={styles.marathiSpokenQuote}>
            “नमस्ते पूजा जी, हो आम्ही ५० टोपल्या तयार करू शकतो. ज्यूट हँडलसोबत २ आठवड्यांत काम पूर्ण होईल. घाऊक दरात आम्ही ₹७५० प्रति नग देऊ शकतो.”
          </Text>

          <View style={styles.englishTranslationRow}>
            <Text style={styles.translationLabel}>English Translation:</Text>
            <Text style={styles.englishTranslationQuote}>
              “Namaste Pooja ji, yes we can make 50 baskets with braided jute handles within 2 weeks at a special bulk price of ₹750/unit.”
            </Text>
          </View>
        </View>

        {/* Action Controls */}
        <View style={styles.actionsSection}>
          {/* Primary CTA: Attach to Custom Quote */}
          <Pressable
            style={({ pressed }) => [styles.attachQuoteBtn, pressed && styles.pressedScale]}
            onPress={handleAttachToQuote}
          >
            <MaterialCommunityIcons name="calculator-variant-outline" size={22} color="#FFFFFF" />
            <Text style={styles.attachQuoteBtnText}>
              Attach to Custom Quote (कोटेशन जोडा)
            </Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />
          </Pressable>

          {/* Secondary CTA: Send Direct Voice Reply */}
          <Pressable
            style={({ pressed }) => [styles.directSendBtn, pressed && styles.pressedScale]}
            onPress={handleSendDirectReply}
          >
            <MaterialCommunityIcons name="send" size={18} color={COLORS.secondary} />
            <Text style={styles.directSendBtnText}>
              Send Voice Reply Directly (थेट उत्तर पाठवा)
            </Text>
          </Pressable>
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
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 40,
    gap: 14,
  },
  recipientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  recipientLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  recipientAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#C1EBDF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipientAvatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  recipientName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  inquiryRef: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  marathiPill: {
    backgroundColor: '#FFEADF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  marathiPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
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
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 3,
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
  pulsingDot: {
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
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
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
    gap: 10,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  transcriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  transcriptionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  transcriptionTagText: {
    fontSize: 11,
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
  marathiSpokenQuote: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 22,
    fontWeight: '600',
  },
  englishTranslationRow: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(222, 192, 183, 0.4)',
    paddingTop: 8,
    gap: 2,
  },
  translationLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  englishTranslationQuote: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  actionsSection: {
    gap: 10,
    marginTop: 6,
  },
  attachQuoteBtn: {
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
  attachQuoteBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  directSendBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: '#BEE8DC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  directSendBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
  pressedState: {
    opacity: 0.7,
  },
});

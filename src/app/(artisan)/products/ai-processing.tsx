import React, { useEffect, useRef, useState } from 'react';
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
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';

export default function AiProcessingScreen() {
  const router = useRouter();

  // Animation values
  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const [currentStep, setCurrentStep] = useState(4); // 4 = Creating details, 5 = Ready
  const [statusPlaying, setStatusPlaying] = useState(false);

  useEffect(() => {
    // Spinner loop
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Pulse glow loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.15,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Auto advance simulation
    const stepTimer = setTimeout(() => {
      setCurrentStep(5);
    }, 2400);

    const navTimer = setTimeout(() => {
      router.push('/products/review' as any);
    }, 3800);

    return () => {
      clearTimeout(stepTimer);
      clearTimeout(navTimer);
    };
  }, []);

  const spinInterpolation = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleManualProceed = () => {
    router.push('/products/review' as any);
  };

  const handlePlayStatus = () => {
    setStatusPlaying(true);
    setTimeout(() => {
      setStatusPlaying(false);
    }, 2500);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Add Craft Product"
        subtitle="पायरी ३: माहिती तयार होत आहे"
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
          {/* Ambient Glow */}
          <Animated.View
            style={[
              styles.ambientSpotlightGlow,
              { transform: [{ scale: pulseScale }] },
            ]}
          />

          {/* Squircle Photo Container (24px radius) */}
          <View style={styles.squirclePhotoFrame}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=600&auto=format&fit=crop',
              }}
              style={styles.spotlightImage}
              resizeMode="cover"
            />
            {/* Audio Wave Crest Badge */}
            <View style={styles.recordedBadge}>
              <MaterialCommunityIcons name="microphone" size={15} color={COLORS.primary} />
              <Text style={styles.recordedText}>Recorded</Text>
            </View>
          </View>

          {/* Cultural Torana Sparkle Emblem */}
          <View style={styles.sparkleTagPill}>
            <MaterialCommunityIcons name="auto-fix" size={15} color={COLORS.tertiary} />
            <Text style={styles.sparkleTagText}>KalaSetu AI Assistant</Text>
          </View>
        </View>

        {/* Editorial Calming Header */}
        <View style={styles.calmHeaderWrap}>
          <Text style={styles.calmTitle}>Understanding your craft...</Text>
          <Text style={styles.calmSubtitle}>
            We're turning your photo and voice into a product listing.
          </Text>
          <Text style={styles.calmSubtitleMarathi}>
            तुमचा फोटो आणि आवाज जोडून उत्पादन माहिती तयार करत आहोत.
          </Text>
        </View>

        {/* Friendly Step Timeline Card */}
        <View style={styles.timelineCard}>
          {/* Step 1: Voice Understood (Complete) */}
          <View style={styles.timelineItem}>
            <View style={styles.checkCircle}>
              <MaterialCommunityIcons name="check" size={20} color={COLORS.secondary} />
            </View>
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>Understanding your voice</Text>
              <Text style={styles.timelineSubtitle}>Regional dialect recorded clearly</Text>
            </View>
          </View>

          <View style={styles.connectorLineComplete} />

          {/* Step 2: Photo Studied (Complete) */}
          <View style={styles.timelineItem}>
            <View style={styles.checkCircle}>
              <MaterialCommunityIcons name="check" size={20} color={COLORS.secondary} />
            </View>
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>Looking at your product photo</Text>
              <Text style={styles.timelineSubtitle}>Lighting &amp; weave details captured</Text>
            </View>
          </View>

          <View style={styles.connectorLineComplete} />

          {/* Step 3: Material & Technique (Complete) */}
          <View style={styles.timelineItem}>
            <View style={styles.checkCircle}>
              <MaterialCommunityIcons name="check" size={20} color={COLORS.secondary} />
            </View>
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>Identifying materials &amp; technique</Text>
              <Text style={styles.timelineSubtitle}>Natural bamboo reed weave verified</Text>
            </View>
          </View>

          <View style={styles.connectorLineActive} />

          {/* Step 4: Active Pulse Step (Creating details) */}
          <View style={styles.timelineItem}>
            {currentStep >= 5 ? (
              <View style={styles.checkCircle}>
                <MaterialCommunityIcons name="check" size={20} color={COLORS.secondary} />
              </View>
            ) : (
              <View style={styles.activeSpinnerWrap}>
                <Animated.View
                  style={[
                    styles.spinnerCircle,
                    { transform: [{ rotate: spinInterpolation }] },
                  ]}
                >
                  <MaterialCommunityIcons name="loading" size={22} color="#FFFFFF" />
                </Animated.View>
              </View>
            )}
            <View style={styles.timelineItemContent}>
              <Text style={[styles.timelineTitle, currentStep < 5 && styles.textPrimaryActive]}>
                Creating your product details
              </Text>
              <Text style={styles.timelineSubtitle}>
                {currentStep >= 5
                  ? 'Description & handmade tags ready'
                  : 'Writing description & handmade tags...'}
              </Text>
            </View>
          </View>

          <View style={currentStep >= 5 ? styles.connectorLineComplete : styles.connectorLineUpcoming} />

          {/* Step 5: Upcoming Step (Price suggestion) */}
          <View style={[styles.timelineItem, currentStep < 5 && styles.opacityFaded]}>
            {currentStep >= 5 ? (
              <View style={styles.checkCircle}>
                <MaterialCommunityIcons name="check" size={20} color={COLORS.secondary} />
              </View>
            ) : (
              <View style={styles.upcomingCircle}>
                <MaterialCommunityIcons name="checkbox-blank-circle-outline" size={18} color="#8A726A" />
              </View>
            )}
            <View style={styles.timelineItemContent}>
              <Text style={styles.timelineTitle}>Suggesting a fair price</Text>
              <Text style={styles.timelineSubtitle}>Balancing your time, material &amp; craft</Text>
            </View>
          </View>
        </View>

        {/* Calm Reassurance Floating Box */}
        <View style={styles.reassuranceCard}>
          <View style={styles.reassuranceLeafWrap}>
            <MaterialCommunityIcons name="leaf" size={20} color={COLORS.tertiary} />
          </View>
          <View style={styles.reassuranceTextWrap}>
            <Text style={styles.reassuranceTitle}>This may take a moment.</Text>
            <Text style={styles.reassuranceDesc}>
              Your craft story is being preserved with care. Take a slow breath while we weave together your handmade showcase.
            </Text>
          </View>
        </View>

        {/* Voice Assist Readout Button */}
        <Pressable
          style={({ pressed }) => [
            styles.voiceAssistBtn,
            statusPlaying && styles.voiceAssistBtnActive,
            pressed && styles.pressedState,
          ]}
          onPress={handlePlayStatus}
        >
          <MaterialCommunityIcons
            name={statusPlaying ? 'waveform' : 'volume-high'}
            size={20}
            color={COLORS.primary}
          />
          <Text style={styles.voiceAssistText}>
            {statusPlaying
              ? 'आवाजात ऐकत आहे (Playing)...'
              : 'Listen to status in your language'}
          </Text>
        </Pressable>

        {/* Manual Proceed Button */}
        <Pressable
          style={({ pressed }) => [styles.manualProceedBtn, pressed && styles.pressedScale]}
          onPress={handleManualProceed}
        >
          <Text style={styles.manualProceedText}>View Generated Listing (तपासणी करा)</Text>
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
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
  pressedState: {
    opacity: 0.7,
  },
});

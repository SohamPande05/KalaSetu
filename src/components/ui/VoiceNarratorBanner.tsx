/**
 * KalaSetu — VoiceNarratorBanner Component
 * 
 * The "मराठीत ऐका" (Listen in Marathi) banner with audio waveform.
 * Appears on Orders, Messages, Products screens.
 * 
 * Usage:
 *   <VoiceNarratorBanner
 *     isPlaying={isAudioPlaying}
 *     onToggle={() => setIsAudioPlaying(!isAudioPlaying)}
 *     narratorText="तुमच्याकडे ३ नवीन ऑर्डर्स आहेत..."
 *   />
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

interface VoiceNarratorBannerProps {
  /** Optional sub-header title (renders in full card container) */
  title?: string;
  /** Optional sub-header description */
  description?: string;
  /** Whether audio is currently playing */
  isPlaying: boolean;
  /** Toggle play/pause */
  onToggle: () => void;
  /** Marathi narrator text shown when playing */
  narratorText?: string;
  /** Button label. Default "मराठीत ऐका" */
  buttonLabel?: string;
}

export default function VoiceNarratorBanner({
  title,
  description,
  isPlaying,
  onToggle,
  narratorText,
  buttonLabel = 'मराठीत ऐका',
}: VoiceNarratorBannerProps) {
  const button = (
    <Pressable
      style={({ pressed }) => [
        styles.narratorBtn,
        isPlaying && styles.narratorBtnActive,
        pressed && styles.pressedScale,
      ]}
      onPress={onToggle}
    >
      <MaterialCommunityIcons
        name={isPlaying ? 'pause' : 'volume-high'}
        size={18}
        color={Colors.primary}
      />
      <Text style={styles.narratorText}>{buttonLabel}</Text>
    </Pressable>
  );

  const wave = isPlaying && narratorText ? (
    <View style={styles.waveBanner}>
      <View style={styles.waveLeft}>
        <MaterialCommunityIcons name="account-voice" size={18} color={Colors.primary} />
        <Text style={styles.waveText}>{narratorText}</Text>
      </View>
      <View style={styles.waveBars}>
        <View style={[styles.bar, { height: 10 }]} />
        <View style={[styles.bar, { height: 18 }]} />
        <View style={[styles.bar, { height: 8 }]} />
        <View style={[styles.bar, { height: 14 }]} />
      </View>
    </View>
  ) : null;

  if (title) {
    return (
      <View style={styles.subHeaderBox}>
        <View style={styles.subHeaderTopRow}>
          <View style={styles.subHeaderTitles}>
            <Text style={styles.subHeaderBigTitle}>{title}</Text>
            {description ? <Text style={styles.subHeaderDesc}>{description}</Text> : null}
          </View>
          {button}
        </View>
        {wave}
      </View>
    );
  }

  return (
    <View>
      {button}
      {wave}
    </View>
  );
}

const styles = StyleSheet.create({
  narratorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: 'rgba(159,60,22,0.15)',
    borderStyle: 'dashed',
  },
  narratorBtnActive: {
    backgroundColor: Colors.surfaceHigh,
    borderColor: Colors.primary,
    borderStyle: 'solid',
  },
  narratorText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  waveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primarySoft,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(159,60,22,0.1)',
  },
  waveLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  waveText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
  waveBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  bar: {
    width: 3,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  pressedScale: {
    transform: [{ scale: 0.97 }],
  },
  subHeaderBox: {
    backgroundColor: '#FFF1EA',
    borderRadius: 18,
    padding: 16,
    gap: 8,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  subHeaderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subHeaderTitles: {
    flex: 1,
  },
  subHeaderBigTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  subHeaderDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

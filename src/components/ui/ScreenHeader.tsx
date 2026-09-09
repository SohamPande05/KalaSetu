/**
 * KalaSetu — ScreenHeader Component
 * 
 * Sticky top header used on all artisan screens.
 * Contains logo, title/subtitle, language pill, voice button, and profile avatar.
 * 
 * Two variants exist across the app:
 *   1. Icon-based: logoBox with hand-heart icon (home, products, profile)
 *   2. Image-based: small product thumbnail as logo (orders, messages)
 * 
 * Usage:
 *   <ScreenHeader title="Orders" subtitle="ARTISAN AI" />
 *   <ScreenHeader title="Artisan Home" subtitle="Artisan Studio" showLangPill />
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform, StatusBar } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';

interface ScreenHeaderProps {
  /** Main title displayed in header */
  title: string;
  /** Small subtitle above or below title (e.g. "ARTISAN AI", "Artisan Studio") */
  subtitle?: string;
  /** If true, subtitle renders above title in small caps. If false, below. Default true. */
  subtitleAbove?: boolean;
  /** Optional thumbnail URL to replace the logo icon */
  logoImageUrl?: string;
  /** Whether to show the language pill button. Default false. */
  showLangPill?: boolean;
  /** Language label to show in pill. Default "मराठी ▾" */
  langLabel?: string;
  /** Whether to show the voice/audio header button. Default true. */
  showVoiceBtn?: boolean;
  /** Whether voice is currently playing */
  isVoicePlaying?: boolean;
  /** Callback when voice button is pressed */
  onVoicePress?: () => void;
  /** Profile avatar URL */
  avatarUrl?: string;
  /** Whether to show profile avatar. Default true. */
  showAvatar?: boolean;
  /** Callback when avatar is pressed */
  onAvatarPress?: () => void;
  /** Optional left icon to show instead of logo (e.g. back button) */
  leftIcon?: React.ReactNode;
}

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&h=200&auto=format&fit=crop';

export default function ScreenHeader({
  title,
  subtitle,
  subtitleAbove = true,
  logoImageUrl,
  showLangPill = false,
  langLabel = 'मराठी ▾',
  showVoiceBtn = true,
  isVoicePlaying = false,
  onVoicePress,
  avatarUrl = DEFAULT_AVATAR,
  showAvatar = true,
  onAvatarPress,
  leftIcon,
}: ScreenHeaderProps) {
  const router = useRouter();

  const handleAvatarPress = () => {
    if (onAvatarPress) {
      onAvatarPress();
    } else {
      router.push('/profile' as any);
    }
  };

  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {leftIcon ? (
          leftIcon
        ) : logoImageUrl ? (
          <Image source={{ uri: logoImageUrl }} style={styles.logoThumb} />
        ) : (
          <View style={styles.logoBox}>
            <MaterialCommunityIcons name="hand-heart-outline" size={18} color={Colors.primary} />
          </View>
        )}
        <View>
          {subtitleAbove && subtitle && (
            <Text style={styles.headerSubtitleAbove}>{subtitle}</Text>
          )}
          <Text style={styles.headerTitle}>{title}</Text>
          {!subtitleAbove && subtitle && (
            <Text style={styles.headerSubtitleBelow}>{subtitle}</Text>
          )}
        </View>
      </View>

      <View style={styles.headerRight}>
        {showLangPill && (
          <Pressable style={styles.langPill}>
            <MaterialCommunityIcons name="microphone" size={14} color={Colors.secondary} />
            <Text style={styles.langText}>{langLabel}</Text>
          </Pressable>
        )}

        {showVoiceBtn && (
          <Pressable
            style={[styles.voiceBtn, isVoicePlaying && styles.voiceBtnActive]}
            onPress={onVoicePress}
            accessibilityLabel="Hear voice help"
          >
            <MaterialCommunityIcons
              name="volume-high"
              size={22}
              color={isVoicePlaying ? Colors.surface : Colors.primary}
            />
          </Pressable>
        )}

        {showAvatar && (
          <Pressable style={styles.profilePicBox} onPress={handleAvatarPress}>
            <Image source={{ uri: avatarUrl }} style={styles.profilePic} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 8 : 8,
    backgroundColor: 'rgba(255,248,245,0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(222,192,183,0.3)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(159,60,22,0.15)',
  },
  logoThumb: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  headerSubtitleAbove: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  headerSubtitleBelow: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.sageSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  langText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.secondary,
  },
  voiceBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(159,60,22,0.15)',
  },
  voiceBtnActive: {
    backgroundColor: Colors.primary,
  },
  profilePicBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: Colors.primary,
    overflow: 'hidden',
  },
  profilePic: {
    width: '100%',
    height: '100%',
    borderRadius: 17,
  },
});

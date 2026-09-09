/**
 * KalaSetu — DetailHeader Component
 * 
 * Reusable navigation header for sub-screens / flow screens.
 * Contains back button (or custom left action), centered title + subtitle,
 * and optional right action (voice button, lang pill, share, or spacer).
 * 
 * Usage:
 *   <DetailHeader title="Order Fulfillment" subtitle="ऑर्डर व्यवस्थापन" />
 *   <DetailHeader
 *     title="Inquiry Details"
 *     subtitle="ग्राहकाची चौकशी"
 *     rightAction={...}
 *   />
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';

interface DetailHeaderProps {
  /** Main screen title */
  title: string;
  /** Optional subtitle below title (often Marathi) */
  subtitle?: string;
  /** Left icon name (MaterialCommunityIcons). Defaults to 'arrow-left' */
  leftIconName?: keyof typeof MaterialCommunityIcons.glyphMap;
  /** Called when left icon is pressed. Defaults to router.back() */
  onBack?: () => void;
  /** Alias for onBack */
  onLeftPress?: () => void;
  /** Custom left element to render instead of the standard icon button */
  leftElement?: React.ReactNode;
  /** Right action element (voice button, lang pill, etc.). If omitted, renders 40px spacer to keep title centered */
  rightAction?: React.ReactNode;
  /** Custom background color */
  backgroundColor?: string;
}

export default function DetailHeader({
  title,
  subtitle,
  leftIconName = 'arrow-left',
  onBack,
  onLeftPress,
  leftElement,
  rightAction,
  backgroundColor = Colors.background,
}: DetailHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    const callback = onLeftPress || onBack;
    if (callback) {
      callback();
    } else {
      router.back();
    }
  };

  return (
    <View style={[styles.header, { backgroundColor }]}>
      {leftElement ? (
        leftElement
      ) : (
        <Pressable
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressedState]}
          onPress={handleBack}
          accessibilityLabel="Go back"
        >
          <MaterialCommunityIcons name={leftIconName} size={24} color={Colors.text} />
        </Pressable>
      )}

      <View style={styles.headerCenter}>
        <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
        {subtitle && <Text style={styles.headerSubtitle} numberOfLines={1}>{subtitle}</Text>}
      </View>

      {rightAction ? (
        rightAction
      ) : (
        <View style={styles.headerRightPlaceholder} />
      )}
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
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(222, 192, 183, 0.3)',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF1EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 1,
  },
  headerRightPlaceholder: {
    width: 40,
  },
  pressedState: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
});

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Platform,
  StatusBar,
  Linking,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader, StatusBadge } from '@/components/ui';

export default function InquiryDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleVoiceReply = () => {
    router.push('/inquiries/voice-reply' as any);
  };

  const handleCreateQuote = () => {
    router.push('/inquiries/create-quote' as any);
  };

  const handleOpenWhatsApp = () => {
    Linking.openURL('https://wa.me/919876543210?text=Namaste%20Pooja%20ji,%20thank%20you%20for%20inquiring%20about%20the%20bamboo%20baskets!');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Inquiry Details"
        subtitle="ग्राहकाची चौकशी"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Status Banner */}
        <View style={styles.topStatusBanner}>
          <View style={styles.buyerIdentity}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>P</Text>
            </View>
            <View>
              <Text style={styles.buyerName}>Pooja Sharma</Text>
              <Text style={styles.buyerLocation}>Pune, Maharashtra • 10 min ago</Text>
            </View>
          </View>

          <StatusBadge status="new" variant="inquiry" label="New Inquiry" />
        </View>

        {/* Regional Audio Translation Pill */}
        <Pressable
          style={({ pressed }) => [
            styles.regionalAudioPill,
            isPlayingAudio && styles.regionalAudioPillActive,
            pressed && styles.pressedState,
          ]}
          onPress={() => setIsPlayingAudio(!isPlayingAudio)}
        >
          <View style={styles.audioPillLeft}>
            <View style={styles.speakerCircle}>
              <MaterialCommunityIcons
                name={isPlayingAudio ? 'pause' : 'volume-high'}
                size={18}
                color="#FFFFFF"
              />
            </View>
            <View>
              <Text style={styles.audioPillTitle}>मराठीत ऐका (Listen in Marathi)</Text>
              <Text style={styles.audioPillSub}>
                {isPlayingAudio
                  ? 'संदेश वाजत आहे (Playing message)...'
                  : 'ग्राहकाचा संदेश मराठीमध्ये ऐका'}
              </Text>
            </View>
          </View>
          <MaterialCommunityIcons name="waveform" size={20} color={COLORS.primary} />
        </Pressable>

        {/* Inquired Product Card */}
        <View style={styles.productCard}>
          <Text style={styles.sectionHeaderTitle}>Inquired Craft Product</Text>
          <View style={styles.productRow}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=400&auto=format&fit=crop',
              }}
              style={styles.productThumb}
            />
            <View style={styles.productMeta}>
              <View style={styles.verifiedTag}>
                <MaterialCommunityIcons name="check-decagram" size={14} color={COLORS.secondary} />
                <Text style={styles.verifiedTagText}>Verified Craft</Text>
              </View>
              <Text style={styles.productTitle}>Handwoven Bamboo Basket</Text>
              <Text style={styles.productPrice}>Listed Price: ₹850</Text>
            </View>
          </View>
        </View>

        {/* Buyer's Message Card */}
        <View style={styles.messageCard}>
          <View style={styles.messageHeader}>
            <View style={styles.messageTag}>
              <MaterialCommunityIcons name="comment-quote-outline" size={18} color={COLORS.primary} />
              <Text style={styles.messageTagText}>Customer Inquiry</Text>
            </View>
            <View style={styles.voiceNotePill}>
              <MaterialCommunityIcons name="microphone" size={14} color={COLORS.secondary} />
              <Text style={styles.voiceNotePillText}>Spoken Audio Note</Text>
            </View>
          </View>

          <Text style={styles.messageEnglishQuote}>
            “Namaste! We love your handwoven bamboo basket. We are looking for 50 pieces for an upcoming festival exhibit in Mumbai. Can you customize the handles with jute braiding, and what would be the best price and timeline?”
          </Text>

          <View style={styles.marathiTranslationBox}>
            <Text style={styles.marathiTranslationTitle}>मराठी अनुवाद:</Text>
            <Text style={styles.marathiTranslationText}>
              "नमस्ते! आम्हाला तुमचा बांबूचा टोपला खूप आवडला. मुंबईतील आगामी सणाच्या प्रदर्शनासाठी आम्हाला ५० नगांची गरज आहे. तुम्ही ज्यूटच्या वेणीने हँडल्स कस्टमाइझ करू शकता का? आणि यासाठी सर्वोत्तम किंमत आणि वेळ काय असेल?"
            </Text>
          </View>
        </View>

        {/* Action Buttons Stack */}
        <View style={styles.actionsSection}>
          {/* Primary CTA: Voice Reply */}
          <Pressable
            style={({ pressed }) => [styles.voiceReplyBtn, pressed && styles.pressedScale]}
            onPress={handleVoiceReply}
          >
            <MaterialCommunityIcons name="microphone" size={22} color="#FFFFFF" />
            <Text style={styles.voiceReplyBtnText}>
              Voice Reply (आवाजात उत्तर द्या)
            </Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />
          </Pressable>

          {/* Secondary CTA: Create Custom Quote */}
          <Pressable
            style={({ pressed }) => [styles.createQuoteBtn, pressed && styles.pressedScale]}
            onPress={handleCreateQuote}
          >
            <MaterialCommunityIcons name="calculator-variant-outline" size={22} color={COLORS.secondary} />
            <Text style={styles.createQuoteBtnText}>
              Create Custom Quote (कोटेशन बनवा)
            </Text>
          </Pressable>

          {/* WhatsApp Action */}
          <Pressable
            style={({ pressed }) => [styles.whatsappBtn, pressed && styles.pressedState]}
            onPress={handleOpenWhatsApp}
          >
            <MaterialCommunityIcons name="whatsapp" size={20} color="#25D366" />
            <Text style={styles.whatsappBtnText}>Chat Directly on WhatsApp</Text>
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
  topStatusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 18,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  buyerIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#C1EBDF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  buyerName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  buyerLocation: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  regionalAudioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF1EA',
    padding: 12,
    borderRadius: 16,
  },
  regionalAudioPillActive: {
    backgroundColor: '#BEE8DC',
  },
  audioPillLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  speakerCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioPillTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  audioPillSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    gap: 10,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  sectionHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF8F5',
    padding: 10,
    borderRadius: 14,
  },
  productThumb: {
    width: 64,
    height: 64,
    borderRadius: 10,
  },
  productMeta: {
    flex: 1,
    gap: 2,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  productTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  productPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    gap: 12,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  messageTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  messageTagText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  voiceNotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#BEE8DC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  voiceNotePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  messageEnglishQuote: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  marathiTranslationBox: {
    backgroundColor: '#FFF1EA',
    padding: 12,
    borderRadius: 12,
    gap: 4,
  },
  marathiTranslationTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  marathiTranslationText: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
  },
  actionsSection: {
    gap: 10,
    marginTop: 6,
  },
  voiceReplyBtn: {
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
  voiceReplyBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  createQuoteBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: '#BEE8DC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  createQuoteBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  whatsappBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#DEC0B7',
  },
  whatsappBtnText: {
    fontSize: 14,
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

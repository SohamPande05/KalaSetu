import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import ArtisanBottomNav from '@/components/artisan-bottom-nav';
import {
  ScreenHeader,
  FilterTabs,
  StatusBadge,
  VoiceNarratorBanner,
  EmptyState,
} from '@/components/ui';

type InquiryFilter = 'all' | 'new' | 'replied' | 'custom';

interface InquiryItem {
  id: string;
  buyerName: string;
  buyerBadge: string;
  location: string;
  timeAgo: string;
  status: 'new' | 'replied' | 'custom';
  productTitle: string;
  productPrice: string;
  productImage: string;
  messageSnippet: string;
  hasVoiceMessage?: boolean;
}

const INQUIRIES_DATA: InquiryItem[] = [
  {
    id: 'inq-101',
    buyerName: 'Pooja Sharma',
    buyerBadge: 'Verified Retailer',
    location: 'Pune, Maharashtra',
    timeAgo: '10 min ago',
    status: 'new',
    productTitle: 'Handwoven Bamboo Basket',
    productPrice: '₹850',
    productImage:
      'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=400&auto=format&fit=crop',
    messageSnippet:
      'Namaste! We love your bamboo basket. Can you make 50 pieces with customized braided jute handles for our Diwali exhibit?',
    hasVoiceMessage: true,
  },
  {
    id: 'inq-102',
    buyerName: 'CraftConnect Store',
    buyerBadge: 'Corporate Partner',
    location: 'Mumbai, Maharashtra',
    timeAgo: '1 hour ago',
    status: 'custom',
    productTitle: 'Terracotta Diya Set',
    productPrice: '₹400 / set',
    productImage:
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=400&auto=format&fit=crop',
    messageSnippet:
      'Looking for 100 customized sets with natural gold-leaf highlights. Can you share a bulk quotation and dispatch timeline?',
    hasVoiceMessage: false,
  },
  {
    id: 'inq-103',
    buyerName: 'Meera Home Interiors',
    buyerBadge: 'Interior Studio',
    location: 'Bengaluru, Karnataka',
    timeAgo: 'Yesterday',
    status: 'replied',
    productTitle: 'Handwoven Bamboo Basket',
    productPrice: '₹850',
    productImage:
      'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=400&auto=format&fit=crop',
    messageSnippet:
      'Quotation sent: ₹37,500 for 50 custom pieces. Buyer reviewing escrow confirmation.',
    hasVoiceMessage: true,
  },
];

export default function InquiriesScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<InquiryFilter>('all');
  const [isAudioNarratorActive, setIsAudioNarratorActive] = useState(false);

  const filteredInquiries = INQUIRIES_DATA.filter((item) => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  const handleOpenInquiry = (inq: InquiryItem) => {
    router.push({
      pathname: '/inquiries/[id]',
      params: { id: inq.id },
    } as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Screen Header */}
      <ScreenHeader
        title="Inquiries"
        subtitle="ARTISAN AI"
        logoImageUrl="https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=100&auto=format&fit=crop"
        isVoicePlaying={isAudioNarratorActive}
        onVoicePress={() => setIsAudioNarratorActive(!isAudioNarratorActive)}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Sub-header & Voice Readout Block */}
        <VoiceNarratorBanner
          title="Buyer Inquiries"
          description="Respond to customer and retail interest."
          isPlaying={isAudioNarratorActive}
          onToggle={() => setIsAudioNarratorActive(!isAudioNarratorActive)}
          narratorText="पूजा शर्मा यांनी ५० बांबू टोपल्यांसाठी चौकशी केली आहे..."
        />

        {/* Filter Pills Row */}
        <FilterTabs
          tabs={[
            { key: 'all', label: 'All', count: 3 },
            { key: 'new', label: 'New', count: 1 },
            { key: 'custom', label: 'Custom Order', count: 1 },
            { key: 'replied', label: 'Replied', count: 1 },
          ]}
          activeKey={filter}
          onSelect={(key) => setFilter(key as InquiryFilter)}
        />

        {/* Inquiries List */}
        <View style={styles.inquiriesList}>
          {filteredInquiries.length === 0 ? (
            <EmptyState
              icon="message-outline"
              title="No inquiries found"
              description="New buyer and retailer messages will appear here."
            />
          ) : (
            filteredInquiries.map((inq) => (
              <Pressable
                key={inq.id}
                style={({ pressed }) => [styles.inquiryCard, pressed && styles.pressedScale]}
                onPress={() => handleOpenInquiry(inq)}
              >
                {/* Top Row: Buyer info & Status */}
                <View style={styles.inquiryHeader}>
                  <View style={styles.buyerHeaderWrap}>
                    <View style={styles.avatarCircle}>
                      <Text style={styles.avatarText}>{inq.buyerName[0]}</Text>
                    </View>
                    <View>
                      <View style={styles.buyerNameRow}>
                        <Text style={styles.buyerNameText}>{inq.buyerName}</Text>
                        <Text style={styles.timeAgoText}>• {inq.timeAgo}</Text>
                      </View>
                      <Text style={styles.buyerLocationText}>
                        {inq.buyerBadge} • {inq.location}
                      </Text>
                    </View>
                  </View>

                  <StatusBadge status={inq.status} variant="inquiry" />
                </View>

                {/* Product Snapshot Box */}
                <View style={styles.productSnapshot}>
                  <Image source={{ uri: inq.productImage }} style={styles.snapshotThumb} />
                  <View style={styles.snapshotMeta}>
                    <Text style={styles.snapshotTitle} numberOfLines={1}>
                      {inq.productTitle}
                    </Text>
                    <Text style={styles.snapshotPrice}>{inq.productPrice}</Text>
                  </View>
                </View>

                {/* Message Snippet */}
                <View style={styles.messageBox}>
                  {inq.hasVoiceMessage && (
                    <View style={styles.voiceNoteTag}>
                      <MaterialCommunityIcons name="microphone" size={14} color={COLORS.primary} />
                      <Text style={styles.voiceNoteTagText}>Spoken Audio Note</Text>
                    </View>
                  )}
                  <Text style={styles.messageSnippetText} numberOfLines={2}>
                    "{inq.messageSnippet}"
                  </Text>
                </View>

                {/* Card Footer */}
                <View style={styles.cardFooter}>
                  <View style={styles.footerLeft}>
                    <MaterialCommunityIcons name="chat-outline" size={16} color={COLORS.secondary} />
                    <Text style={styles.footerResponseTag}>Instant Voice Response Available</Text>
                  </View>

                  <View style={styles.viewReplyBtn}>
                    <Text style={styles.viewReplyText}>View &amp; Reply</Text>
                    <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.primary} />
                  </View>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      {/* Bottom Nav Integration */}
      <ArtisanBottomNav activeTab="messages" />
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
    paddingTop: 12,
    paddingBottom: 110,
    gap: 14,
  },
  inquiriesList: {
    gap: 12,
  },
  inquiryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    gap: 12,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  inquiryHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  buyerHeaderWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#BEE8DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  buyerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buyerNameText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  timeAgoText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  buyerLocationText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  productSnapshot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF8F5',
    padding: 8,
    borderRadius: 12,
  },
  snapshotThumb: {
    width: 46,
    height: 46,
    borderRadius: 8,
  },
  snapshotMeta: {
    flex: 1,
  },
  snapshotTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  snapshotPrice: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 1,
  },
  messageBox: {
    backgroundColor: '#FFF1EA',
    padding: 12,
    borderRadius: 12,
    gap: 6,
  },
  voiceNoteTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: '#FCE3D6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  voiceNoteTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  messageSnippetText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.text,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(222, 192, 183, 0.3)',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerResponseTag: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  viewReplyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewReplyText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  pressedScale: {
    transform: [{ scale: 0.99 }],
  },
  pressedState: {
    opacity: 0.7,
  },
});

import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import ArtisanBottomNav from '@/components/artisan-bottom-nav';
import { EmptyState, FilterTabs, ScreenHeader, StatusBadge } from '@/components/ui';
import {
  formatInquiryTime,
  listArtisanInquiries,
  type InquiryRecord,
} from '@/lib/inquiries';

type InquiryFilter = 'all' | 'new' | 'read' | 'replied';

export default function InquiriesScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<InquiryFilter>('all');
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const loadInquiries = useCallback(async (refreshing = false) => {
    if (refreshing) setIsRefreshing(true);
    else setIsLoading(true);
    setErrorMessage('');
    try {
      const rows = await listArtisanInquiries();
      setInquiries(rows);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not load inquiries.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadInquiries(false);
    }, [loadInquiries])
  );

  const filteredInquiries = inquiries.filter((item) => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScreenHeader
        title="Inquiries"
        subtitle="Buyer Messages"
        showVoiceBtn={false}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadInquiries(true)}
            tintColor={COLORS.primary}
          />
        }
      >
        <FilterTabs
          tabs={[
            { key: 'all', label: 'All', count: inquiries.length },
            {
              key: 'new',
              label: 'New',
              count: inquiries.filter((i) => i.status === 'new').length,
            },
            {
              key: 'read',
              label: 'Read',
              count: inquiries.filter((i) => i.status === 'read').length,
            },
            {
              key: 'replied',
              label: 'Replied',
              count: inquiries.filter((i) => i.status === 'replied').length,
            },
          ]}
          activeKey={filter}
          onSelect={(key) => setFilter(key as InquiryFilter)}
        />

        {!!errorMessage && (
          <View style={styles.errorBox}>
            <Text accessibilityRole="alert" style={styles.errorText}>
              {errorMessage}
            </Text>
            <Pressable style={styles.retryBtn} onPress={() => void loadInquiries(false)}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </Pressable>
          </View>
        )}

        {isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.mutedText}>Loading buyer inquiries…</Text>
          </View>
        ) : filteredInquiries.length === 0 ? (
          <EmptyState
            icon="message-text-outline"
            title={filter === 'all' ? 'No inquiries yet' : `No ${filter} inquiries`}
            description="When buyers contact you about an active craft listing, their messages appear privately here."
          />
        ) : (
          filteredInquiries.map((inq) => (
            <Pressable
              key={inq.id}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              onPress={() =>
                router.push({
                  pathname: '/inquiries/[id]',
                  params: { id: inq.id },
                } as any)
              }
            >
              <View style={styles.cardTop}>
                <View style={styles.buyerRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {(inq.customer_name || 'B').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.buyerName}>{inq.customer_name || 'Buyer'}</Text>
                    <Text style={styles.metaText}>
                      {inq.product_title || 'Product inquiry'} • {formatInquiryTime(inq.created_at)}
                    </Text>
                  </View>
                </View>

                <StatusBadge
                  status={inq.status}
                  variant="inquiry"
                  label={
                    inq.status === 'new'
                      ? 'New'
                      : inq.status === 'replied'
                        ? 'Replied'
                        : 'Read'
                  }
                />
              </View>

              <Text style={styles.snippet} numberOfLines={3}>
                {inq.message}
              </Text>

              {inq.artisan_reply && (
                <View style={styles.replyPreview}>
                  <MaterialCommunityIcons name="reply" size={14} color={COLORS.secondary} />
                  <Text style={styles.replyPreviewText} numberOfLines={1}>
                    You replied: {inq.artisan_reply}
                  </Text>
                </View>
              )}
            </Pressable>
          ))
        )}
      </ScrollView>

      <ArtisanBottomNav activeTab="messages" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  scrollContent: { padding: 16, paddingBottom: 110, gap: 12 },
  errorBox: {
    backgroundColor: COLORS.errorSoft,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  errorText: { fontSize: 13, color: COLORS.error },
  retryBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
  },
  retryBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.error },
  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  mutedText: { fontSize: 13, color: COLORS.textSecondary },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  buyerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  buyerName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  metaText: { fontSize: 12, color: COLORS.textSecondary },
  snippet: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.secondarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  replyPreviewText: { flex: 1, fontSize: 12, fontWeight: '600', color: COLORS.secondary },
  pressed: { opacity: 0.85 },
});

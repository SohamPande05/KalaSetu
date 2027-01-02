import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader, StatusBadge } from '@/components/ui';
import {
  formatInquiryTime,
  getInquiryById,
  markInquiryRead,
  MAX_INQUIRY_LENGTH,
  replyToInquiry,
  type InquiryRecord,
} from '@/lib/inquiries';

export default function InquiryDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const inquiryId = Array.isArray(id) ? id[0] : id;

  const [inquiry, setInquiry] = useState<InquiryRecord | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadInquiry = useCallback(async () => {
    if (!inquiryId) {
      setErrorMessage('Missing inquiry ID.');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      const row = await getInquiryById(inquiryId);
      if (!row) {
        setInquiry(null);
        setErrorMessage('This inquiry could not be found or you do not have access.');
        return;
      }
      setInquiry(row);
      setReplyText(row.artisan_reply ?? '');
      if (row.status === 'new') {
        void markInquiryRead(row.id);
        setInquiry({ ...row, status: 'read' });
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not load inquiry details.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [inquiryId]);

  useFocusEffect(
    useCallback(() => {
      void loadInquiry();
    }, [loadInquiry])
  );

  const handleSendReply = async () => {
    if (!inquiry || isSending) return;
    setErrorMessage('');
    setSuccessMessage('');
    setIsSending(true);
    try {
      await replyToInquiry(inquiry.id, replyText);
      const nowIso = new Date().toISOString();
      setInquiry({
        ...inquiry,
        artisan_reply: replyText.trim(),
        replied_at: nowIso,
        status: 'replied',
      });
      setSuccessMessage('Reply sent! The buyer can now read your response in their account.');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not send reply.'
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <DetailHeader
        title="Inquiry Details"
        subtitle="ग्राहकाची चौकशी"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
        rightAction={
          inquiry ? (
            <StatusBadge
              status={inquiry.status}
              variant="inquiry"
              label={
                inquiry.status === 'new'
                  ? 'New'
                  : inquiry.status === 'replied'
                    ? 'Replied'
                    : 'Read'
              }
            />
          ) : undefined
        }
      />

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.mutedText}>Loading inquiry…</Text>
        </View>
      ) : !inquiry ? (
        <View style={styles.centerBox}>
          <MaterialCommunityIcons name="lock-outline" size={40} color={COLORS.error} />
          <Text style={styles.errorText}>{errorMessage || 'Inquiry unavailable.'}</Text>
          <Pressable style={styles.secondaryBtn} onPress={() => router.replace('/messages')}>
            <Text style={styles.secondaryBtnText}>Back to Inbox</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <View style={styles.buyerRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(inquiry.customer_name || 'B').charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.buyerName}>{inquiry.customer_name || 'Buyer'}</Text>
                <Text style={styles.mutedText}>
                  {inquiry.product_title || 'Product inquiry'} • {formatInquiryTime(inquiry.created_at)}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Buyer’s Message</Text>
            <Text style={styles.messageText}>{inquiry.message}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              {inquiry.artisan_reply ? 'Your Reply (editable)' : 'Write Your Reply'}
            </Text>
            <Text style={styles.mutedText}>
              Private between you and the buyer. Only your reply and status are updated.
            </Text>
            <TextInput
              accessibilityLabel="Reply to buyer"
              style={styles.replyInput}
              placeholder="Write availability, pricing, customization, or delivery timeline…"
              placeholderTextColor={COLORS.textMuted}
              multiline
              maxLength={MAX_INQUIRY_LENGTH}
              value={replyText}
              onChangeText={setReplyText}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>
              {replyText.length} / {MAX_INQUIRY_LENGTH}
            </Text>

            {!!errorMessage && (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {errorMessage}
              </Text>
            )}
            {!!successMessage && (
              <View style={styles.successBox}>
                <MaterialCommunityIcons name="check-circle-outline" size={18} color={COLORS.secondary} />
                <Text style={styles.successText}>{successMessage}</Text>
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              disabled={isSending}
              style={[styles.sendBtn, isSending && styles.disabled]}
              onPress={() => void handleSendReply()}
            >
              {isSending ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <MaterialCommunityIcons name="send-outline" size={18} color={COLORS.white} />
                  <Text style={styles.sendBtnText}>
                    {inquiry.artisan_reply ? 'Update Reply' : 'Send Reply'}
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  scrollContent: { padding: 16, paddingBottom: 40, gap: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  buyerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  buyerName: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  messageText: { fontSize: 15, lineHeight: 22, color: COLORS.text },
  mutedText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  replyInput: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.inputBg,
  },
  charCount: { fontSize: 11, color: COLORS.textSecondary, alignSelf: 'flex-end' },
  errorText: { fontSize: 13, color: COLORS.error },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.secondarySoft,
    padding: 10,
    borderRadius: 10,
  },
  successText: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.secondary },
  sendBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sendBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  secondaryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  disabled: { opacity: 0.6 },
});

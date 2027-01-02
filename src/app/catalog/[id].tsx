import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';
import { getActiveProductById, type PublicProduct } from '@/lib/catalog';
import { formatProductPrice } from '@/lib/products';

export default function BuyerProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const productId = Array.isArray(id) ? id[0] : id;

  const [product, setProduct] = useState<PublicProduct | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadProduct = useCallback(async () => {
    if (!productId) {
      setErrorMessage('Missing product ID.');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      const row = await getActiveProductById(productId);
      setProduct(row);
      setSelectedImageIdx(0);
      if (!row) {
        setErrorMessage('This craft listing is unavailable or not currently published.');
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not load this product.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  useFocusEffect(
    useCallback(() => {
      void loadProduct();
    }, [loadProduct])
  );

  const activeImageUri = product?.images[selectedImageIdx]?.signed_url ?? null;
  const regionLabel = [product?.region_district, product?.region_state]
    .filter(Boolean)
    .join(', ');

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <DetailHeader
        title="Handmade Craft"
        subtitle="Direct from Artisan"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
      />

      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.mutedText}>Loading craft details…</Text>
        </View>
      ) : !product ? (
        <View style={styles.centerState}>
          <MaterialCommunityIcons name="eye-off-outline" size={42} color={COLORS.textMuted} />
          <Text style={styles.errorText}>{errorMessage || 'Listing unavailable.'}</Text>
          <Pressable style={styles.secondaryBtn} onPress={() => router.replace('/catalog' as any)}>
            <Text style={styles.secondaryBtnText}>Back to Catalog</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.heroCard}>
            {activeImageUri ? (
              <Image source={{ uri: activeImageUri }} style={styles.heroImage} contentFit="cover" />
            ) : (
              <View style={styles.imageFallback}>
                <MaterialCommunityIcons name="image-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.mutedText}>Image preview unavailable</Text>
              </View>
            )}
          </View>

          {product.images.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbRow}
            >
              {product.images.map((img, idx) => (
                <Pressable
                  key={img.id}
                  style={[styles.thumbWrap, idx === selectedImageIdx && styles.thumbSelected]}
                  onPress={() => setSelectedImageIdx(idx)}
                >
                  {img.signed_url ? (
                    <Image source={{ uri: img.signed_url }} style={styles.thumbImg} contentFit="cover" />
                  ) : (
                    <View style={styles.thumbPlaceholder} />
                  )}
                </Pressable>
              ))}
            </ScrollView>
          )}

          <View style={styles.card}>
            <Text style={styles.categoryText}>{product.category_name}</Text>
            <Text style={styles.titleText}>{product.title}</Text>
            <Text style={styles.priceText}>
              {formatProductPrice(product.price_min, product.price_max)}
            </Text>

            <View style={styles.badgeRow}>
              {product.artisan_is_verified && (
                <View style={styles.badge}>
                  <MaterialCommunityIcons name="check-decagram" size={14} color={COLORS.secondary} />
                  <Text style={styles.badgeText}>Verified Artisan</Text>
                </View>
              )}
              {product.artisan_gi_tag && (
                <View style={styles.badge}>
                  <MaterialCommunityIcons name="certificate-outline" size={14} color={COLORS.tertiary} />
                  <Text style={styles.badgeText}>GI Tagged</Text>
                </View>
              )}
              {product.artisan_experience_years !== null && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{product.artisan_experience_years} yrs craft</Text>
                </View>
              )}
            </View>

            {!!regionLabel && (
              <View style={styles.regionRow}>
                <MaterialCommunityIcons name="map-marker-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.mutedText}>{regionLabel}</Text>
              </View>
            )}
          </View>

          {product.materials.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Materials</Text>
              <View style={styles.badgeRow}>
                {product.materials.map((mat, idx) => (
                  <View key={`${mat}-${idx}`} style={styles.materialChip}>
                    <Text style={styles.materialText}>{mat}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>About This Craft</Text>
            <Text style={styles.bodyText}>{product.description || 'No description provided.'}</Text>
          </View>

          <Pressable
            style={styles.inquireBtn}
            onPress={() =>
              Alert.alert(
                'Coming in Step 9',
                'Direct buyer-to-artisan inquiry sending will be wired next in Step 9.'
              )
            }
          >
            <MaterialCommunityIcons name="message-text-outline" size={20} color={COLORS.white} />
            <Text style={styles.inquireBtnText}>Send Inquiry to Artisan</Text>
          </Pressable>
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
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  scrollContent: { padding: 16, paddingBottom: 40, gap: 14 },
  heroCard: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceLow,
  },
  heroImage: { width: '100%', height: '100%' },
  imageFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  thumbRow: { gap: 10 },
  thumbWrap: {
    width: 64,
    height: 64,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbSelected: { borderColor: COLORS.primary },
  thumbImg: { width: '100%', height: '100%' },
  thumbPlaceholder: { flex: 1, backgroundColor: COLORS.surfaceLow },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  categoryText: { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
  titleText: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  priceText: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.secondarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: COLORS.secondary },
  regionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  materialChip: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  materialText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  bodyText: { fontSize: 14, lineHeight: 21, color: COLORS.textSecondary },
  mutedText: { fontSize: 13, color: COLORS.textSecondary },
  errorText: { fontSize: 14, color: COLORS.error, textAlign: 'center' },
  inquireBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  inquireBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  secondaryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
});

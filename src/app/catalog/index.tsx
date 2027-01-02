import React, { useCallback, useMemo, useState } from 'react';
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
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import {
  listActiveProducts,
  listCatalogFilters,
  scoreAndFilterCatalog,
  type PublicProduct,
} from '@/lib/catalog';
import { formatProductPrice, type CategoryOption } from '@/lib/products';

export default function BuyerCatalogScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const loadCatalog = useCallback(async (refreshing = false) => {
    if (refreshing) setIsRefreshing(true);
    else setIsLoading(true);
    setErrorMessage('');

    try {
      const [activeProducts, filters] = await Promise.all([
        listActiveProducts(),
        listCatalogFilters(),
      ]);
      setProducts(activeProducts);
      setCategories(filters.categories);
      setStates(filters.states);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not load the craft catalog.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadCatalog(false);
    }, [loadCatalog])
  );

  const results = useMemo(
    () =>
      scoreAndFilterCatalog(products, {
        query: searchQuery,
        categoryId: selectedCategoryId,
        stateName: selectedState,
      }),
    [products, searchQuery, selectedCategoryId, selectedState]
  );

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategoryId('');
    setSelectedState('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.brandTitle}>KalaSetu</Text>
          <Text style={styles.brandSubtitle}>Discover authentic handmade crafts</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open your account"
          style={styles.accountBtn}
          onPress={() => router.push('/customer-account')}
        >
          <MaterialCommunityIcons name="account-outline" size={22} color={COLORS.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadCatalog(true)}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Search Input */}
        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={20} color={COLORS.textSecondary} />
          <TextInput
            accessibilityLabel="Search crafts in English or regional language"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search bamboo, pottery, Marathi/Hindi terms…"
            placeholderTextColor={COLORS.textMuted}
            returnKeyType="search"
          />
          {!!searchQuery && (
            <Pressable
              accessibilityLabel="Clear search"
              onPress={() => setSearchQuery('')}
              hitSlop={8}
            >
              <MaterialCommunityIcons name="close-circle" size={18} color={COLORS.textSecondary} />
            </Pressable>
          )}
        </View>

        {/* Category Filter Row */}
        {categories.length > 0 && (
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Craft Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              <Pressable
                style={[styles.chip, !selectedCategoryId && styles.chipActive]}
                onPress={() => setSelectedCategoryId('')}
              >
                <Text style={[styles.chipText, !selectedCategoryId && styles.chipTextActive]}>
                  All
                </Text>
              </Pressable>
              {categories.map((cat) => {
                const active = cat.id === selectedCategoryId;
                return (
                  <Pressable
                    key={cat.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setSelectedCategoryId(active ? '' : cat.id)}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {cat.name_en}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Region Filter Row */}
        {states.length > 0 && (
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Region</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              <Pressable
                style={[styles.chip, !selectedState && styles.chipActive]}
                onPress={() => setSelectedState('')}
              >
                <Text style={[styles.chipText, !selectedState && styles.chipTextActive]}>
                  All India
                </Text>
              </Pressable>
              {states.map((stateName) => {
                const active = stateName === selectedState;
                return (
                  <Pressable
                    key={stateName}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setSelectedState(active ? '' : stateName)}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {stateName}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        <View style={styles.resultsBar}>
          <Text style={styles.resultsCount}>
            {results.length} active craft{results.length === 1 ? '' : 's'}
          </Text>
          {(!!searchQuery || !!selectedCategoryId || !!selectedState) && (
            <Pressable onPress={clearFilters}>
              <Text style={styles.clearText}>Clear filters</Text>
            </Pressable>
          )}
        </View>

        {!!errorMessage && (
          <View style={styles.errorBox}>
            <Text accessibilityRole="alert" style={styles.errorText}>
              {errorMessage}
            </Text>
            <Pressable style={styles.retryBtn} onPress={() => void loadCatalog(false)}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </Pressable>
          </View>
        )}

        {isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.mutedText}>Loading active crafts…</Text>
          </View>
        ) : results.length === 0 ? (
          <View style={styles.centerBox}>
            <MaterialCommunityIcons name="store-search-outline" size={44} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No matching active crafts</Text>
            <Text style={styles.mutedText}>
              Draft and private listings never appear in buyer search. Try clearing filters or checking back later.
            </Text>
          </View>
        ) : (
          results.map(({ product, matchReasons }) => {
            const coverUri = product.images[0]?.signed_url ?? null;
            const regionLabel = [product.region_district, product.region_state]
              .filter(Boolean)
              .join(', ');
            return (
              <Pressable
                key={product.id}
                style={({ pressed }) => [styles.productCard, pressed && styles.pressed]}
                onPress={() =>
                  router.push({
                    pathname: '/catalog/[id]',
                    params: { id: product.id },
                  } as any)
                }
              >
                {coverUri ? (
                  <Image source={{ uri: coverUri }} style={styles.cardImage} contentFit="cover" />
                ) : (
                  <View style={[styles.cardImage, styles.imagePlaceholder]}>
                    <MaterialCommunityIcons name="image-outline" size={32} color={COLORS.textMuted} />
                  </View>
                )}

                <View style={styles.cardBody}>
                  <View style={styles.metaRow}>
                    <Text style={styles.categoryText}>{product.category_name}</Text>
                    {product.artisan_is_verified && (
                      <View style={styles.verifiedPill}>
                        <MaterialCommunityIcons name="check-decagram" size={13} color={COLORS.secondary} />
                        <Text style={styles.verifiedText}>Verified</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.productTitle} numberOfLines={2}>
                    {product.title}
                  </Text>

                  <Text style={styles.priceText}>
                    {formatProductPrice(product.price_min, product.price_max)}
                  </Text>

                  {!!regionLabel && (
                    <View style={styles.regionRow}>
                      <MaterialCommunityIcons
                        name="map-marker-outline"
                        size={14}
                        color={COLORS.textSecondary}
                      />
                      <Text style={styles.regionText}>{regionLabel}</Text>
                    </View>
                  )}

                  {matchReasons.length > 0 && (
                    <View style={styles.reasonRow}>
                      {matchReasons.map((reason) => (
                        <View key={reason} style={styles.reasonChip}>
                          <Text style={styles.reasonText}>{reason}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })
        )}

        <Text style={styles.footerNote}>
          Search currently uses direct text and filter matching. Multilingual semantic (pgvector) search will be added after catalog data and visibility rules stabilize.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  brandTitle: { fontSize: 22, fontWeight: '700', color: COLORS.primary },
  brandSubtitle: { fontSize: 12, color: COLORS.textSecondary },
  accountBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scrollContent: { padding: 16, paddingBottom: 40, gap: 12 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text, paddingVertical: 8 },
  filterGroup: { gap: 6 },
  filterLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  chipRow: { gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  chipTextActive: { color: COLORS.white },
  resultsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  resultsCount: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  clearText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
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
  centerBox: { paddingVertical: 40, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  mutedText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 19 },
  productCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: '#251911',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardImage: { width: '100%', aspectRatio: 16 / 10, backgroundColor: COLORS.surfaceLow },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: 14, gap: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  categoryText: { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.secondarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  verifiedText: { fontSize: 11, fontWeight: '700', color: COLORS.secondary },
  productTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  priceText: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  regionRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  regionText: { fontSize: 12, color: COLORS.textSecondary },
  reasonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  reasonChip: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  reasonText: { fontSize: 11, fontWeight: '600', color: COLORS.primary },
  footerNote: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
  },
  pressed: { opacity: 0.85 },
});

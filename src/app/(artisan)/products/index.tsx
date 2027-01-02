import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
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
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import ArtisanBottomNav from '@/components/artisan-bottom-nav';
import { EmptyState, FilterTabs, StatusBadge } from '@/components/ui';
import {
  deleteProduct,
  formatProductPrice,
  listMyProducts,
  updateProductStatus,
  type SavedProduct,
} from '@/lib/products';

type FilterType = 'all' | 'active' | 'drafts';

export default function MyProductsScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('all');
  const [products, setProducts] = useState<SavedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<SavedProduct | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [isMutating, setIsMutating] = useState(false);

  const loadProducts = useCallback(async (showRefreshSpinner = false) => {
    if (showRefreshSpinner) setIsRefreshing(true);
    else setIsLoading(true);
    setErrorMessage('');
    try {
      const rows = await listMyProducts();
      setProducts(rows);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not load your products.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadProducts(false);
    }, [loadProducts])
  );

  const filteredProducts = products.filter((p) => {
    if (filter === 'active') return p.status === 'active';
    if (filter === 'drafts') return p.status === 'draft';
    return true;
  });

  const openOptions = (product: SavedProduct) => {
    setSelectedProduct(product);
    setOptionsModalVisible(true);
  };

  const handleToggleStatus = async () => {
    if (!selectedProduct || isMutating) return;
    const nextStatus = selectedProduct.status === 'active' ? 'draft' : 'active';
    setIsMutating(true);
    try {
      await updateProductStatus(selectedProduct.id, nextStatus);
      setProducts((prev) =>
        prev.map((p) => (p.id === selectedProduct.id ? { ...p, status: nextStatus } : p))
      );
      setOptionsModalVisible(false);
    } catch (error) {
      Alert.alert(
        'Could not update status',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedProduct || isMutating) return;
    const target = selectedProduct;
    setIsMutating(true);
    try {
      await deleteProduct(target);
      setProducts((prev) => prev.filter((p) => p.id !== target.id));
      setOptionsModalVisible(false);
    } catch (error) {
      Alert.alert(
        'Could not delete product',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const confirmDelete = () => {
    if (!selectedProduct) return;
    if (Platform.OS === 'web') {
      void handleDelete();
      return;
    }
    Alert.alert(
      'Delete Product',
      `Remove "${selectedProduct.title}" from your catalog?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void handleDelete() },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <MaterialCommunityIcons name="palette-swatch" size={20} color={COLORS.white} />
          </View>
          <View>
            <View style={styles.brandTextRow}>
              <Text style={styles.brandTitle}>KalaSetu</Text>
              <View style={styles.studioPill}>
                <Text style={styles.studioText}>Studio</Text>
              </View>
            </View>
            <Text style={styles.brandSub}>Artisan Workspace</Text>
          </View>
        </View>

        <Pressable style={styles.avatarBtn} onPress={() => router.push('/profile')}>
          <MaterialCommunityIcons name="account" size={20} color={COLORS.white} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadProducts(true)}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.pageTitleRow}>
          <View style={styles.titleTextContainer}>
            <Text style={styles.pageTitle}>My Products</Text>
            <Text style={styles.pageSubtitle}>Saved drafts and live listings</Text>
          </View>

          <Pressable
            style={({ pressed }) => [styles.addBtn, pressed && styles.btnPressed]}
            onPress={() => router.push('/products/add')}
          >
            <MaterialCommunityIcons name="plus-circle" size={20} color={COLORS.primary} />
            <Text style={styles.addBtnText}>Add Product</Text>
          </Pressable>
        </View>

        <View style={{ marginBottom: 16 }}>
          <FilterTabs
            tabs={[
              { key: 'all', label: 'All', count: products.length },
              {
                key: 'active',
                label: 'Active',
                count: products.filter((p) => p.status === 'active').length,
              },
              {
                key: 'drafts',
                label: 'Drafts',
                count: products.filter((p) => p.status === 'draft').length,
              },
            ]}
            activeKey={filter}
            onSelect={(key) => setFilter(key as FilterType)}
          />
        </View>

        {!!errorMessage && (
          <View style={styles.errorBox}>
            <Text accessibilityRole="alert" style={styles.errorText}>
              {errorMessage}
            </Text>
            <Pressable style={styles.retryBtn} onPress={() => void loadProducts(false)}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </Pressable>
          </View>
        )}

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading your products…</Text>
          </View>
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            icon="package-variant"
            title={filter === 'all' ? 'No products yet' : `No ${filter} products`}
            description="Capture a craft photo and voice story to create your first saved draft."
            actionLabel="+ Add Product"
            onAction={() => router.push('/products/add')}
          />
        ) : (
          filteredProducts.map((product) => {
            const coverUri = product.images[0]?.signed_url ?? null;
            return (
              <Pressable
                key={product.id}
                style={({ pressed }) => [styles.productCard, pressed && styles.btnPressed]}
                onPress={() =>
                  router.push({
                    pathname: '/products/[id]',
                    params: { id: product.id },
                  } as any)
                }
              >
                <View style={styles.cardHeader}>
                  <StatusBadge
                    status={product.status === 'active' ? 'active' : 'draft'}
                    variant="product"
                    label={
                      product.status === 'active'
                        ? 'Active'
                        : product.status === 'sold_out'
                          ? 'Sold Out'
                          : 'Draft • Private'
                    }
                  />
                  <Pressable
                    hitSlop={8}
                    style={styles.moreBtn}
                    onPress={() => openOptions(product)}
                  >
                    <MaterialCommunityIcons name="dots-horizontal" size={20} color={COLORS.textMuted} />
                  </Pressable>
                </View>

                <View style={styles.cardBody}>
                  {coverUri ? (
                    <Image source={{ uri: coverUri }} style={styles.productImage} contentFit="cover" />
                  ) : (
                    <View style={[styles.productImage, styles.imagePlaceholder]}>
                      <MaterialCommunityIcons name="image-outline" size={28} color={COLORS.textMuted} />
                    </View>
                  )}

                  <View style={styles.productDetails}>
                    <Text style={styles.productCategory}>{product.category_name}</Text>
                    <Text style={styles.productTitle} numberOfLines={2}>
                      {product.title}
                    </Text>
                    <Text style={styles.productPrice}>
                      {formatProductPrice(product.price_min, product.price_max)}
                    </Text>
                    {product.voice_story_path && (
                      <View style={styles.voiceBadge}>
                        <MaterialCommunityIcons name="microphone" size={13} color={COLORS.secondary} />
                        <Text style={styles.voiceBadgeText}>Voice story saved</Text>
                      </View>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={optionsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOptionsModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => !isMutating && setOptionsModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {selectedProduct?.title}
            </Text>
            <Pressable
              disabled={isMutating}
              style={styles.modalOption}
              onPress={() => void handleToggleStatus()}
            >
              <MaterialCommunityIcons
                name={selectedProduct?.status === 'active' ? 'eye-off-outline' : 'publish'}
                size={20}
                color={COLORS.secondary}
              />
              <Text style={styles.modalOptionText}>
                {selectedProduct?.status === 'active'
                  ? 'Move back to Draft'
                  : 'Publish to buyers'}
              </Text>
            </Pressable>
            <Pressable
              disabled={isMutating}
              style={styles.modalOption}
              onPress={confirmDelete}
            >
              <MaterialCommunityIcons name="trash-can-outline" size={20} color={COLORS.error} />
              <Text style={[styles.modalOptionText, { color: COLORS.error }]}>
                Delete product
              </Text>
            </Pressable>
            <Pressable
              disabled={isMutating}
              style={styles.modalCancel}
              onPress={() => setOptionsModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <ArtisanBottomNav activeTab="products" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.background,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTextRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  studioPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
  },
  studioText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },
  brandSub: { fontSize: 11, color: COLORS.textSecondary },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 110 },
  pageTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  titleTextContainer: { flex: 1 },
  pageTitle: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  pageSubtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  btnPressed: { opacity: 0.78 },
  errorBox: {
    backgroundColor: COLORS.errorSoft,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    gap: 8,
  },
  errorText: { color: COLORS.error, fontSize: 13, lineHeight: 19 },
  retryBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
  },
  retryBtnText: { color: COLORS.error, fontWeight: '700', fontSize: 13 },
  loadingWrap: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  loadingText: { color: COLORS.textSecondary, fontSize: 13 },
  productCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: '#251911',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  moreBtn: { padding: 4 },
  cardBody: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  productImage: {
    width: 84,
    height: 84,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceLow,
  },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  productDetails: { flex: 1, gap: 3 },
  productCategory: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  productTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  productPrice: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  voiceBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  voiceBadgeText: { fontSize: 11, fontWeight: '600', color: COLORS.secondary },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    gap: 8,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceLow,
  },
  modalOptionText: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  modalCancel: { alignItems: 'center', paddingVertical: 12, marginTop: 4 },
  modalCancelText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
});

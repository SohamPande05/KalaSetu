import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Platform,
  StatusBar,
  Animated,
  Modal,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import ArtisanBottomNav from '@/components/artisan-bottom-nav';
import { FilterTabs, StatusBadge, EmptyState } from '@/components/ui';

type FilterType = 'all' | 'active' | 'drafts';

interface ProductItem {
  id: string;
  title: string;
  price: string;
  status: 'active' | 'draft';
  views: number;
  inquiries: number;
  imageUrl: string;
  audioLanguage: string;
  category: string;
}

const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-1',
    title: 'Handwoven Bamboo Basket',
    price: '₹700 – ₹900',
    status: 'active',
    views: 12,
    inquiries: 3,
    imageUrl: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=600&auto=format&fit=crop',
    audioLanguage: 'Hindi / मराठी',
    category: 'Home Decor • Traditional Utility',
  },
  {
    id: 'prod-2',
    title: 'Terracotta Diya Set',
    price: '₹350 – ₹500',
    status: 'active',
    views: 8,
    inquiries: 1,
    imageUrl: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=600&auto=format&fit=crop',
    audioLanguage: 'Hindi / मराठी',
    category: 'Festive Clayware • Hand-Fired',
  },
  {
    id: 'prod-3',
    title: 'Bamboo Storage Vessel',
    price: '₹1,200',
    status: 'draft',
    views: 0,
    inquiries: 0,
    imageUrl: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?q=80&w=600&auto=format&fit=crop',
    audioLanguage: 'Hindi',
    category: 'Storage • Wild River Bamboo',
  },
];

export default function MyProductsScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('all');
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceToastText, setVoiceToastText] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);

  // Pulse animation for mic
  const micPulseAnim = useRef(new Animated.Value(1)).current;

  const toggleVoiceAssistant = () => {
    if (isVoiceListening) {
      setIsVoiceListening(false);
      setVoiceToastText('');
    } else {
      setIsVoiceListening(true);
      setVoiceToastText('Listening in मराठी... "बांबू टोपल्या दाखवा" (Show bamboo baskets)');
      
      Animated.loop(
        Animated.sequence([
          Animated.timing(micPulseAnim, { toValue: 1.15, duration: 400, useNativeDriver: true }),
          Animated.timing(micPulseAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        ])
      ).start();

      setTimeout(() => {
        setIsVoiceListening(false);
        setVoiceToastText('');
        micPulseAnim.setValue(1);
      }, 3500);
    }
  };

  const toggleAudio = (id: string) => {
    if (playingAudioId === id) {
      setPlayingAudioId(null);
    } else {
      setPlayingAudioId(id);
      setTimeout(() => {
        setPlayingAudioId(null);
      }, 4000);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (filter === 'active') return p.status === 'active';
    if (filter === 'drafts') return p.status === 'draft';
    return true;
  });

  const openOptions = (product: ProductItem) => {
    setSelectedProduct(product);
    setOptionsModalVisible(true);
  };

  const toggleProductStatus = () => {
    if (!selectedProduct) return;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === selectedProduct.id
          ? { ...p, status: p.status === 'active' ? 'draft' : 'active' }
          : p
      )
    );
    setOptionsModalVisible(false);
    Alert.alert(
      'Status Updated',
      `"${selectedProduct.title}" is now ${selectedProduct.status === 'active' ? 'saved as Draft' : 'Active and visible to buyers'}.`
    );
  };

  const handleDeleteProduct = () => {
    if (!selectedProduct) return;
    Alert.alert(
      'Delete Product',
      `Are you sure you want to remove "${selectedProduct.title}" from your catalog?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setProducts((prev) => prev.filter((p) => p.id !== selectedProduct.id));
            setOptionsModalVisible(false);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Top Header */}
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

        <View style={styles.headerActions}>
          <Pressable 
            style={[styles.headerIconBtn, isVoiceListening && styles.headerIconBtnActive]} 
            onPress={toggleVoiceAssistant}
          >
            <MaterialCommunityIcons 
              name={isVoiceListening ? "waveform" : "microphone"} 
              size={22} 
              color={isVoiceListening ? COLORS.primary : COLORS.textSecondary} 
            />
          </Pressable>
          <Pressable style={styles.avatarBtn} onPress={() => router.push('/profile')}>
            <MaterialCommunityIcons name="account" size={20} color={COLORS.white} />
          </Pressable>
        </View>
      </View>

      {/* Voice Assistant Toast Banner */}
      {isVoiceListening && (
        <View style={styles.voiceToast}>
          <MaterialCommunityIcons name="record-rec" size={20} color={COLORS.primary} />
          <Text style={styles.voiceToastMessage}>{voiceToastText}</Text>
        </View>
      )}

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Title & Add Product Button */}
        <View style={styles.pageTitleRow}>
          <View style={styles.titleTextContainer}>
            <Text style={styles.pageTitle}>My Products</Text>
            <Text style={styles.pageSubtitle}>Your digital collection of crafts</Text>
          </View>

          <Pressable 
            style={({ pressed }) => [styles.addBtn, pressed && styles.btnPressed]}
            onPress={() => router.push('/products/add')}
          >
            <MaterialCommunityIcons name="plus-circle" size={20} color={COLORS.primary} />
            <Text style={styles.addBtnText}>Add Product</Text>
          </Pressable>
        </View>

        {/* Voice Assistance Quick Banner */}
        <View style={styles.voiceBanner}>
          <View style={styles.voiceBannerIconContainer}>
            <MaterialCommunityIcons name="account-voice" size={22} color={COLORS.primary} />
          </View>
          <View style={styles.voiceBannerText}>
            <Text style={styles.voiceBannerTitle}>बोलकर माहिती बदला (Voice Assist)</Text>
            <Text style={styles.voiceBannerSub}>Tap mic to speak about any product</Text>
          </View>
          <Animated.View style={{ transform: [{ scale: micPulseAnim }] }}>
            <Pressable 
              style={[styles.voiceBannerMicBtn, isVoiceListening && { backgroundColor: COLORS.tertiary }]}
              onPress={toggleVoiceAssistant}
            >
              <MaterialCommunityIcons name="microphone" size={20} color={COLORS.white} />
            </Pressable>
          </Animated.View>
        </View>

        {/* Filter Chips */}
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

        {/* Product List */}
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon="package-variant"
            title="No products found"
            description="Add a new craft listing to start receiving buyer inquiries."
            actionLabel="+ Add First Product"
            onAction={() => router.push('/products/add')}
          />
        ) : (
          filteredProducts.map((product) => {
            const isPlaying = playingAudioId === product.id;
            return (
              <View key={product.id} style={styles.productCard}>
                {/* Card Header (Status + More Options) */}
                <View style={styles.cardHeader}>
                  <StatusBadge
                    status={product.status}
                    variant="product"
                    label={product.status === 'active' ? 'Active' : 'Draft • Unpublished'}
                  />

                  <Pressable 
                    style={styles.moreBtn} 
                    onPress={() => openOptions(product)}
                  >
                    <MaterialCommunityIcons name="dots-horizontal" size={20} color={COLORS.textMuted} />
                  </Pressable>
                </View>

                {/* Main Product Info (Image + Details) */}
                <View style={styles.cardBody}>
                  <Image source={{ uri: product.imageUrl }} style={styles.productImage} />
                  
                  <View style={styles.productDetails}>
                    <Text style={styles.productCategory}>{product.category}</Text>
                    <Text style={styles.productTitle} numberOfLines={1}>{product.title}</Text>
                    <Text style={styles.productPrice}>{product.price}</Text>

                    {/* Engagement Metrics */}
                    <View style={styles.metricsRow}>
                      <View style={styles.metricItem}>
                        <MaterialCommunityIcons name="eye-outline" size={15} color={COLORS.sage} />
                        <Text style={styles.metricText}>{product.views} views</Text>
                      </View>
                      <View style={styles.metricItem}>
                        <MaterialCommunityIcons name="message-text-outline" size={15} color={COLORS.primary} />
                        <Text style={styles.metricText}>{product.inquiries} inquiries</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Card Footer (Audio Story Pill + View Details) */}
                <View style={styles.cardFooter}>
                  <Pressable 
                    style={[styles.audioBtn, isPlaying && styles.audioBtnActive]}
                    onPress={() => toggleAudio(product.id)}
                  >
                    <View style={styles.audioIconCircle}>
                      <MaterialCommunityIcons 
                        name={isPlaying ? "pause" : "volume-high"} 
                        size={16} 
                        color={COLORS.primary} 
                      />
                    </View>
                    <Text style={styles.audioBtnText}>
                      {isPlaying ? 'आवाज सुरू आहे (Playing...)' : `Hear ${product.audioLanguage}`}
                    </Text>
                  </Pressable>

                  <Pressable 
                    style={styles.viewProductBtn}
                    onPress={() => router.push(`/products/${product.id}` as any)}
                  >
                    <Text style={styles.viewProductText}>View Product</Text>
                    <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.primary} />
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Options Action Sheet Modal */}
      <Modal
        visible={optionsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOptionsModalVisible(false)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setOptionsModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{selectedProduct?.title}</Text>
            
            <Pressable 
              style={styles.modalOption}
              onPress={() => {
                setOptionsModalVisible(false);
                if (selectedProduct) {
                  router.push(`/products/${selectedProduct.id}` as any);
                }
              }}
            >
              <MaterialCommunityIcons name="file-document-edit-outline" size={22} color={COLORS.text} />
              <Text style={styles.modalOptionText}>View / Edit Details</Text>
            </Pressable>

            <Pressable 
              style={styles.modalOption}
              onPress={toggleProductStatus}
            >
              <MaterialCommunityIcons 
                name={selectedProduct?.status === 'active' ? "pause-circle-outline" : "play-circle-outline"} 
                size={22} 
                color={COLORS.text} 
              />
              <Text style={styles.modalOptionText}>
                {selectedProduct?.status === 'active' ? 'Mark as Draft (Hide from Buyers)' : 'Publish as Active'}
              </Text>
            </Pressable>

            <Pressable 
              style={styles.modalOption}
              onPress={() => {
                setOptionsModalVisible(false);
                Alert.alert('Share Craft', `Share link for "${selectedProduct?.title}" copied to clipboard!`);
              }}
            >
              <MaterialCommunityIcons name="share-variant-outline" size={22} color={COLORS.text} />
              <Text style={styles.modalOptionText}>Share via WhatsApp</Text>
            </Pressable>

            <Pressable 
              style={[styles.modalOption, { borderBottomWidth: 0 }]}
              onPress={handleDeleteProduct}
            >
              <MaterialCommunityIcons name="trash-can-outline" size={22} color={COLORS.error} />
              <Text style={[styles.modalOptionText, { color: COLORS.error }]}>Delete Product</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {/* Persistent Bottom Navigation */}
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
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  brandTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  studioPill: {
    backgroundColor: COLORS.secondarySoft,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  studioText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.sage,
    textTransform: 'uppercase',
  },
  brandSub: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtnActive: {
    backgroundColor: COLORS.primarySoft,
  },
  avatarBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  voiceToastMessage: {
    fontSize: 13,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  pageTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  titleTextContainer: {
    maxWidth: '65%',
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  pageSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#F8D7C9',
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  voiceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF2EB',
    padding: 12,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FCE0D4',
  },
  voiceBannerIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  voiceBannerText: {
    flex: 1,
  },
  voiceBannerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  voiceBannerSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  voiceBannerMicBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: '#251911',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  moreBtn: {
    padding: 4,
  },
  cardBody: {
    flexDirection: 'row',
    gap: 12,
  },
  productImage: {
    width: 90,
    height: 90,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceCard,
  },
  productDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  productCategory: {
    fontSize: 10,
    textTransform: 'uppercase',
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 2,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 6,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  audioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  audioBtnActive: {
    opacity: 0.7,
  },
  audioIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  viewProductBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewProductText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(37,25,17,0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
});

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
  Alert,
  Modal,
  Share,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader, StatusBadge } from '@/components/ui';
import ArtisanBottomNav from '@/components/artisan-bottom-nav';

const PRODUCT_DATABASE: Record<string, any> = {
  'prod-1': {
    id: 'prod-1',
    title: 'Handwoven Bamboo Basket',
    category: 'Home Decor • Traditional Utility',
    priceRange: '₹700 – ₹900',
    stock: 8,
    status: 'active',
    materials: 'Bamboo, Natural Cane Fiber',
    technique: 'Hand Weaving (Twill pattern)',
    origin: 'Kolhapur, Maharashtra',
    dimensions: '12" dia × 6" height',
    story: 'Made by hand using wild river bamboo and heirloom weaving techniques passed down through three generations in Kolhapur.',
    description: 'A beautiful handwoven bamboo basket crafted with sustainable river cane. Extremely durable, lightweight, and ideal for fruit display or mindful storage.',
    views: 12,
    inquiries: 3,
    orders: 1,
    imageUrl: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=800&auto=format&fit=crop',
  },
  'prod-2': {
    id: 'prod-2',
    title: 'Terracotta Diya Set',
    category: 'Festive Clayware • Hand-Fired',
    priceRange: '₹350 – ₹500',
    stock: 15,
    status: 'active',
    materials: 'Natural River Clay, Organic Ochre',
    technique: 'Wheel-thrown & Wood-fired',
    origin: 'Kolhapur, Maharashtra',
    dimensions: '3.5" dia each (Set of 6)',
    story: 'Sculpted on a traditional wooden potter wheel using riverbank clay, sundried and wood-fired in an earthen kiln with zero artificial glazes.',
    description: 'A set of 6 authentic terracotta oil lamps with intricate floral engravings. Perfect for festive ceremonies and natural home ambiance.',
    views: 8,
    inquiries: 1,
    orders: 0,
    imageUrl: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=800&auto=format&fit=crop',
  },
  'prod-3': {
    id: 'prod-3',
    title: 'Bamboo Storage Vessel',
    category: 'Storage • Wild River Bamboo',
    priceRange: '₹1,200',
    stock: 3,
    status: 'draft',
    materials: 'Aged Bamboo, Natural Resin',
    technique: 'Hexagonal Weave with Wood Base',
    origin: 'Kolhapur, Maharashtra',
    dimensions: '14" height × 10" dia',
    story: 'Designed for dry food and spice storage, reinforced with natural resin to protect from moisture.',
    description: 'A tall cylindrical storage container with an airtight lid hand-woven from mature bamboo stalks.',
    views: 0,
    inquiries: 0,
    orders: 0,
    imageUrl: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?q=80&w=800&auto=format&fit=crop',
  },
};

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const product = PRODUCT_DATABASE[id || 'prod-1'] || PRODUCT_DATABASE['prod-1'];

  const [isActive, setIsActive] = useState(product.status === 'active');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [deactivateModalVisible, setDeactivateModalVisible] = useState(false);

  const toggleAudio = () => {
    if (isPlayingAudio) {
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      setTimeout(() => {
        setIsPlayingAudio(false);
      }, 3500);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out "${product.title}" crafted by Savitri Tai on KalaSetu! Direct from Kolhapur artisans: https://kalasetu.in/craft/${product.id}`,
      });
    } catch {
      Alert.alert('Share', `Link for ${product.title} copied!`);
    }
  };

  const confirmDeactivation = () => {
    setIsActive(false);
    setDeactivateModalVisible(false);
    Alert.alert('Listing Paused', 'This craft is now hidden from buyers. You can reactivate anytime.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <DetailHeader
        title="Product Details"
        subtitle="उत्पादनाचा तपशील"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
        rightAction={<StatusBadge status={isActive ? 'Active' : 'Draft'} />}
      />

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Product Gallery Card */}
        <View style={styles.heroCard}>
          <Image source={{ uri: product.imageUrl }} style={styles.heroImage} />
          <View style={styles.heroGradient} />

          {/* Badges Overlaid */}
          <View style={styles.overlayBadgesRow}>
            <View style={styles.overlayBadge}>
              <MaterialCommunityIcons name="shield-check" size={15} color={COLORS.sage} />
              <Text style={styles.overlayBadgeText}>Artisan-Verified Origin</Text>
            </View>

            <View style={styles.overlayBadge}>
              <MaterialCommunityIcons name="leaf" size={15} color={COLORS.tertiary} />
              <Text style={styles.overlayBadgeText}>Natural Materials</Text>
            </View>
          </View>
        </View>

        {/* Title & Pricing Card */}
        <View style={styles.sectionCard}>
          <Text style={styles.categoryLabel}>{product.category}</Text>
          <Text style={styles.titleText}>{product.title}</Text>

          <View style={styles.priceStockRow}>
            <Text style={styles.priceText}>{product.priceRange}</Text>
            <View style={styles.stockBadge}>
              <Text style={styles.stockBadgeText}>Stock: {product.stock} available</Text>
            </View>
          </View>

          {/* Spoken Dialect Audio Story Pill */}
          <Pressable 
            style={[styles.audioStoryBtn, isPlayingAudio && styles.audioStoryBtnPlaying]}
            onPress={toggleAudio}
          >
            <View style={styles.audioIconCircle}>
              <MaterialCommunityIcons 
                name={isPlayingAudio ? "pause" : "volume-high"} 
                size={18} 
                color={COLORS.primary} 
              />
            </View>
            <View style={styles.audioTextWrap}>
              <Text style={styles.audioTitle}>Listen in Hindi / मराठी</Text>
              <Text style={styles.audioSub}>
                {isPlayingAudio ? 'Playing artisan craft story...' : 'Tap to hear your recorded story'}
              </Text>
            </View>
            <MaterialCommunityIcons 
              name={isPlayingAudio ? "waveform" : "play-circle"} 
              size={24} 
              color={COLORS.primary} 
            />
          </Pressable>
        </View>

        {/* Listing Engagement Metrics Tile */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionHeading}>Listing Engagement</Text>
            <Text style={styles.pastDaysText}>Past 30 days</Text>
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricTile}>
              <MaterialCommunityIcons name="eye-outline" size={20} color={COLORS.textMuted} />
              <Text style={styles.metricCount}>{product.views}</Text>
              <Text style={styles.metricLabel}>Views</Text>
            </View>

            <View style={styles.metricTile}>
              <MaterialCommunityIcons name="message-text-outline" size={20} color={COLORS.primary} />
              <Text style={[styles.metricCount, { color: COLORS.primary }]}>{product.inquiries}</Text>
              <Text style={styles.metricLabel}>Inquiries</Text>
            </View>

            <View style={styles.metricTile}>
              <MaterialCommunityIcons name="shopping-outline" size={20} color={COLORS.sage} />
              <Text style={[styles.metricCount, { color: COLORS.sage }]}>{product.orders}</Text>
              <Text style={styles.metricLabel}>Orders</Text>
            </View>
          </View>
        </View>

        {/* Specifications Card */}
        <View style={styles.sectionCard}>
          <View style={styles.specHeaderRow}>
            <View style={styles.specIconBox}>
              <MaterialCommunityIcons name="tools" size={16} color={COLORS.primary} />
            </View>
            <Text style={styles.sectionHeading}>Product Specifications</Text>
          </View>

          <View style={styles.specGrid}>
            <View style={styles.specItem}>
              <Text style={styles.specLabel}>Materials</Text>
              <Text style={styles.specValue}>{product.materials}</Text>
            </View>

            <View style={styles.specItem}>
              <Text style={styles.specLabel}>Technique</Text>
              <Text style={styles.specValue}>{product.technique}</Text>
            </View>

            <View style={styles.specItem}>
              <Text style={styles.specLabel}>Origin Region</Text>
              <Text style={styles.specValue}>{product.origin}</Text>
            </View>

            <View style={styles.specItem}>
              <Text style={styles.specLabel}>Dimensions</Text>
              <Text style={styles.specValue}>{product.dimensions}</Text>
            </View>
          </View>

          {/* Heritage Story Quote */}
          <View style={styles.quoteBox}>
            <MaterialCommunityIcons name="format-quote-open" size={20} color={COLORS.primary} />
            <Text style={styles.quoteText}>"{product.story}"</Text>
          </View>
        </View>

        {/* Description Card */}
        <View style={styles.sectionCard}>
          <View style={styles.specHeaderRow}>
            <View style={styles.specIconBox}>
              <MaterialCommunityIcons name="text-box-outline" size={16} color={COLORS.primary} />
            </View>
            <Text style={styles.sectionHeading}>Description</Text>
          </View>
          <Text style={styles.bodyDescription}>{product.description}</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <Pressable 
            style={styles.editBtn}
            onPress={() => router.push('/products/add')}
          >
            <MaterialCommunityIcons name="file-document-edit-outline" size={20} color={COLORS.white} />
            <Text style={styles.editBtnText}>Edit Product</Text>
          </Pressable>

          <View style={styles.secondaryActionRow}>
            <Pressable style={styles.shareBtn} onPress={handleShare}>
              <MaterialCommunityIcons name="share-variant" size={18} color={COLORS.primary} />
              <Text style={styles.shareBtnText}>Share Product</Text>
            </Pressable>

            <Pressable 
              style={styles.deactivateBtn}
              onPress={() => {
                if (isActive) {
                  setDeactivateModalVisible(true);
                } else {
                  setIsActive(true);
                  Alert.alert('Listing Active', 'Product is now visible to all online buyers.');
                }
              }}
            >
              <MaterialCommunityIcons 
                name={isActive ? "pause-circle-outline" : "play-circle-outline"} 
                size={18} 
                color={isActive ? COLORS.error : COLORS.sage} 
              />
              <Text style={[styles.deactivateBtnText, { color: isActive ? COLORS.error : COLORS.sage }]}>
                {isActive ? 'Pause / Deactivate' : 'Reactivate'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Deactivation Confirmation Modal */}
      <Modal
        visible={deactivateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeactivateModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconWarning}>
              <MaterialCommunityIcons name="eye-off-outline" size={28} color={COLORS.error} />
            </View>
            <Text style={styles.modalTitle}>Pause this listing?</Text>
            <Text style={styles.modalSub}>
              This product will be hidden from online buyers. You can reactivate anytime without losing inquiries.
            </Text>

            <Pressable style={styles.confirmDeactivateBtn} onPress={confirmDeactivation}>
              <Text style={styles.confirmDeactivateBtnText}>Yes, Pause Listing</Text>
            </Pressable>

            <Pressable 
              style={styles.cancelModalBtn}
              onPress={() => setDeactivateModalVisible(false)}
            >
              <Text style={styles.cancelModalBtnText}>Keep Active</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Persistent Bottom Nav */}
      <ArtisanBottomNav activeTab="products" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  heroCard: {
    width: '100%',
    height: 250,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceCard,
    position: 'relative',
    marginBottom: 14,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroGradient: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  overlayBadgesRow: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    gap: 8,
  },
  overlayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  overlayBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: '#251911',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 4,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  priceStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  priceText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
  },
  stockBadge: {
    backgroundColor: COLORS.surfaceCard,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  stockBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  audioStoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    padding: 12,
    borderRadius: 16,
    marginTop: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#F8D7C9',
  },
  audioStoryBtnPlaying: {
    backgroundColor: '#FFE3D6',
  },
  audioIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioTextWrap: {
    flex: 1,
  },
  audioTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  audioSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  pastDaysText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  metricTile: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  metricCount: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: '600',
  },
  specHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  specIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
  },
  specItem: {
    width: '50%',
  },
  specLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  specValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '600',
    marginTop: 2,
  },
  quoteBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 14,
    marginTop: 14,
    gap: 8,
  },
  quoteText: {
    flex: 1,
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  bodyDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  actionSection: {
    gap: 10,
    marginTop: 4,
    marginBottom: 20,
  },
  editBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
  editBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  secondaryActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  shareBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  shareBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  deactivateBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deactivateBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(37,25,17,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#251911',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  modalIconWarning: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFDAD6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  modalSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 18,
  },
  confirmDeactivateBtn: {
    width: '100%',
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  confirmDeactivateBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  cancelModalBtn: {
    width: '100%',
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelModalBtnText: {
    color: COLORS.text,
    fontWeight: '600',
    fontSize: 14,
  },
});

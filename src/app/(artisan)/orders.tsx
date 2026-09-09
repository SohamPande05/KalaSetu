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

type OrderFilter = 'all' | 'new' | 'preparing' | 'shipped' | 'completed';

interface OrderItem {
  id: string;
  orderNumber: string;
  timeAgo: string;
  status: 'new' | 'preparing' | 'shipped' | 'completed';
  buyerName: string;
  buyerType: string;
  location: string;
  productTitle: string;
  quantity: string;
  totalAmount: string;
  imageUrl: string;
  paymentStatus: string;
  courierTracking?: string;
}

const ORDERS_DATA: OrderItem[] = [
  {
    id: 'ord-101',
    orderNumber: 'KS-ORD-9281',
    timeAgo: 'Today, 10 min ago',
    status: 'new',
    buyerName: 'CraftConnect Store',
    buyerType: 'Retail Partner',
    location: 'Mumbai, Maharashtra',
    productTitle: 'Handwoven Bamboo Basket',
    quantity: '50 pieces',
    totalAmount: '₹40,000',
    imageUrl:
      'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=400&auto=format&fit=crop',
    paymentStatus: 'Payment Assured • Escrow Protected',
  },
  {
    id: 'ord-102',
    orderNumber: 'KS-ORD-8812',
    timeAgo: 'Yesterday',
    status: 'preparing',
    buyerName: 'Meera Home',
    buyerType: 'Interior Studio',
    location: 'Bengaluru, Karnataka',
    productTitle: 'Terracotta Diya Set',
    quantity: '20 sets',
    totalAmount: '₹8,000',
    imageUrl:
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=400&auto=format&fit=crop',
    paymentStatus: 'Advance 50% Paid (₹4,000)',
  },
  {
    id: 'ord-103',
    orderNumber: 'KS-ORD-7740',
    timeAgo: '3 days ago',
    status: 'shipped',
    buyerName: 'Pooja Sharma',
    buyerType: 'Individual Collector',
    location: 'Pune, Maharashtra',
    productTitle: 'Handwoven Bamboo Basket',
    quantity: '2 pieces',
    totalAmount: '₹1,800',
    imageUrl:
      'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=400&auto=format&fit=crop',
    paymentStatus: 'Fully Paid (Online)',
    courierTracking: 'DTDC Express: #MH-882194',
  },
];

export default function OrdersScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const filteredOrders = ORDERS_DATA.filter((ord) => {
    if (filter === 'all') return true;
    return ord.status === filter;
  });

  const handleOpenOrder = (order: OrderItem) => {
    router.push({
      pathname: '/orders/[id]',
      params: { id: order.id },
    } as any);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Reusable Screen Header */}
      <ScreenHeader
        title="Orders"
        subtitle="ARTISAN AI"
        logoImageUrl="https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=100&auto=format&fit=crop"
        isVoicePlaying={isAudioPlaying}
        onVoicePress={() => setIsAudioPlaying(!isAudioPlaying)}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Sub-header & Voice Readout Block */}
        <VoiceNarratorBanner
          title="Orders"
          description="Keep track of your craft orders."
          isPlaying={isAudioPlaying}
          onToggle={() => setIsAudioPlaying(!isAudioPlaying)}
          narratorText="तुमच्याकडे ३ नवीन ऑर्डर्स आहेत..."
        />

        {/* Filter Pills Row */}
        <FilterTabs
          tabs={[
            { key: 'all', label: 'All', count: 3 },
            { key: 'new', label: 'New', count: 1 },
            { key: 'preparing', label: 'Preparing', count: 1 },
            { key: 'shipped', label: 'Shipped', count: 1 },
            { key: 'completed', label: 'Completed', count: 0 },
          ]}
          activeKey={filter}
          onSelect={(key) => setFilter(key as OrderFilter)}
        />

        {/* Orders List Container */}
        <View style={styles.ordersListContainer}>
          {filteredOrders.length === 0 ? (
            <EmptyState
              icon="package-variant"
              title="No orders in this category"
              description="Check back soon or view all your current customer orders."
            />
          ) : (
            filteredOrders.map((order) => (
              <Pressable
                key={order.id}
                style={({ pressed }) => [styles.orderCard, pressed && styles.pressedScale]}
                onPress={() => handleOpenOrder(order)}
              >
                {/* Card Header: Time & Status */}
                <View style={styles.orderCardHeader}>
                  <View style={styles.timeWrap}>
                    <MaterialCommunityIcons
                      name="clock-outline"
                      size={15}
                      color={COLORS.textSecondary}
                    />
                    <Text style={styles.timeText}>{order.timeAgo}</Text>
                  </View>

                  <StatusBadge status={order.status} variant="order" />
                </View>

                {/* Buyer Info */}
                <View style={styles.buyerInfoRow}>
                  <View style={styles.buyerStoreTitleRow}>
                    <MaterialCommunityIcons
                      name={order.status === 'preparing' ? 'office-building' : 'storefront'}
                      size={18}
                      color={order.status === 'preparing' ? COLORS.tertiary : COLORS.secondary}
                    />
                    <Text style={styles.buyerNameText}>{order.buyerName}</Text>
                  </View>
                  <Text style={styles.buyerLocationText}>
                    {order.buyerType} • {order.location}
                  </Text>
                </View>

                {/* Product & Summary */}
                <View style={styles.productSummaryBox}>
                  <Image source={{ uri: order.imageUrl }} style={styles.productThumb} />
                  <View style={styles.productMeta}>
                    <Text style={styles.productTitle} numberOfLines={1}>
                      {order.productTitle}
                    </Text>
                    <View style={styles.quantityPriceRow}>
                      <Text style={styles.quantityText}>{order.quantity}</Text>
                      <Text style={styles.dotSeparator}>•</Text>
                      <Text style={styles.totalAmountText}>{order.totalAmount}</Text>
                    </View>
                  </View>
                </View>

                {/* Card Footnote: Payment Assurance & Navigation Action */}
                <View style={styles.orderCardFootnote}>
                  <View style={styles.assuranceWrap}>
                    <MaterialCommunityIcons
                      name={order.status === 'shipped' ? 'truck-delivery' : 'check-decagram'}
                      size={16}
                      color={COLORS.secondary}
                    />
                    <Text style={styles.assuranceText} numberOfLines={1}>
                      {order.courierTracking ? order.courierTracking : 'Payment Assured'}
                    </Text>
                  </View>

                  <View style={styles.viewDetailsBtn}>
                    <Text style={styles.viewDetailsText}>View Order Details</Text>
                    <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.primary} />
                  </View>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      {/* Shared Bottom Nav */}
      <ArtisanBottomNav activeTab="orders" />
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
  ordersListContainer: {
    gap: 12,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    gap: 10,
    shadowColor: '#2B1E16',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  orderCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  buyerInfoRow: {
    gap: 2,
  },
  buyerStoreTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buyerNameText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  buyerLocationText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    paddingLeft: 24,
  },
  productSummaryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF1EA',
    padding: 10,
    borderRadius: 14,
  },
  productThumb: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  productMeta: {
    flex: 1,
    minWidth: 0,
  },
  productTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  quantityPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  quantityText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  dotSeparator: {
    color: COLORS.border,
  },
  totalAmountText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  orderCardFootnote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(222, 192, 183, 0.3)',
  },
  assuranceWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    marginRight: 6,
  },
  assuranceText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  viewDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewDetailsText: {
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

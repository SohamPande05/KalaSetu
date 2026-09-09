import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors as COLORS } from '@/constants/colors';

export type ArtisanTab = 'home' | 'products' | 'orders' | 'messages' | 'profile';

interface ArtisanBottomNavProps {
  activeTab: ArtisanTab;
}

export default function ArtisanBottomNav({ activeTab }: ArtisanBottomNavProps) {
  const router = useRouter();

  const handleNavigate = (tab: ArtisanTab) => {
    if (tab === activeTab) return;
    switch (tab) {
      case 'home':
        router.replace('/home');
        break;
      case 'products':
        router.replace('/products/index');
        break;
      case 'orders':
        router.replace('/orders');
        break;
      case 'messages':
        router.replace('/messages');
        break;
      case 'profile':
        router.replace('/profile');
        break;
    }
  };

  return (
    <View style={styles.bottomNavContainer}>
      <View style={styles.bottomNav}>
        {/* Home */}
        <Pressable 
          style={[styles.navItem, activeTab === 'home' && styles.navItemActive]} 
          onPress={() => handleNavigate('home')}
        >
          <MaterialCommunityIcons 
            name={activeTab === 'home' ? "home" : "home-outline"} 
            size={24} 
            color={activeTab === 'home' ? COLORS.primary : COLORS.textMuted} 
          />
          <Text style={[styles.navText, activeTab === 'home' && styles.navTextActive]}>Home</Text>
        </Pressable>

        {/* Products */}
        <Pressable 
          style={[styles.navItem, activeTab === 'products' && styles.navItemActive]} 
          onPress={() => handleNavigate('products')}
        >
          <MaterialCommunityIcons 
            name={activeTab === 'products' ? "package-variant-closed" : "package-variant"} 
            size={24} 
            color={activeTab === 'products' ? COLORS.primary : COLORS.textMuted} 
          />
          <Text style={[styles.navText, activeTab === 'products' && styles.navTextActive]}>Products</Text>
        </Pressable>

        {/* Orders */}
        <Pressable 
          style={[styles.navItem, activeTab === 'orders' && styles.navItemActive]} 
          onPress={() => handleNavigate('orders')}
        >
          <MaterialCommunityIcons 
            name={activeTab === 'orders' ? "shopping" : "shopping-outline"} 
            size={24} 
            color={activeTab === 'orders' ? COLORS.primary : COLORS.textMuted} 
          />
          <Text style={[styles.navText, activeTab === 'orders' && styles.navTextActive]}>Orders</Text>
        </Pressable>

        {/* Messages */}
        <Pressable 
          style={[styles.navItem, activeTab === 'messages' && styles.navItemActive]} 
          onPress={() => handleNavigate('messages')}
        >
          <View>
            <MaterialCommunityIcons 
              name={activeTab === 'messages' ? "message-text" : "message-outline"} 
              size={24} 
              color={activeTab === 'messages' ? COLORS.primary : COLORS.textMuted} 
            />
            <View style={styles.badgeDot} />
          </View>
          <Text style={[styles.navText, activeTab === 'messages' && styles.navTextActive]}>Messages</Text>
        </Pressable>

        {/* Profile */}
        <Pressable 
          style={[styles.navItem, activeTab === 'profile' && styles.navItemActive]} 
          onPress={() => handleNavigate('profile')}
        >
          <MaterialCommunityIcons 
            name={activeTab === 'profile' ? "badge-account-horizontal" : "badge-account-horizontal-outline"} 
            size={24} 
            color={activeTab === 'profile' ? COLORS.primary : COLORS.textMuted} 
          />
          <Text style={[styles.navText, activeTab === 'profile' && styles.navTextActive]}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNavContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    paddingTop: 8,
    shadowColor: '#251911',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    maxWidth: 500,
    alignSelf: 'center',
    width: '100%',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    minWidth: 64,
  },
  navItemActive: {
    backgroundColor: COLORS.primarySoft,
  },
  navText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 3,
  },
  navTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  badgeDot: {
    position: 'absolute',
    top: -1,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
});

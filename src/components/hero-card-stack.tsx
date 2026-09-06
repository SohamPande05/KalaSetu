import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
  PanResponder,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const COLORS = {
  primary: '#9F3C16',
  primarySoft: '#FFEDE4',
  white: '#FFFFFF',
  border: '#DEC0B7',
};

type HeroCard = {
  id: string;
  uri: string;
  badge: string;
};

const heroCards: HeroCard[] = [
  {
    id: 'card-1',
    uri: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=1200&auto=format&fit=crop',
    badge: 'TRADITION • MAKER • PROCESS',
  },
  {
    id: 'card-2',
    uri: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?q=80&w=1200&auto=format&fit=crop',
    badge: 'HANDWOVEN • TEXTILES',
  },
  {
    id: 'card-3',
    uri: 'https://images.unsplash.com/photo-1594736797933-d0e501ba2fe8?q=80&w=1200&auto=format&fit=crop',
    badge: 'POTTERY • CLAY WORK',
  },
];

export default function HeroCardStack() {
  const [activeIndex, setActiveIndex] = useState(0);
  const pan = useRef(new Animated.ValueXY()).current;

  const rotate = pan.x.interpolate({
    inputRange: [-180, 0, 180],
    outputRange: ['-8deg', '0deg', '8deg'],
  });

  const goToNext = () => {
    pan.setValue({ x: 0, y: 0 });
    setActiveIndex((prev) => (prev + 1) % heroCards.length);
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 8,
      onPanResponderMove: Animated.event([null, { dx: pan.x }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gesture) => {
        const swiped = Math.abs(gesture.dx) > 90;

        if (swiped) {
          Animated.timing(pan, {
            toValue: { x: gesture.dx > 0 ? 500 : -500, y: 0 },
            duration: 220,
            useNativeDriver: false,
          }).start(goToNext);
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
            friction: 6,
          }).start();
        }
      },
    })
  ).current;

  return (
    <View style={styles.heroWrapper}>
      {heroCards.map((card, index) => {
        const offset =
          (index - activeIndex + heroCards.length) % heroCards.length;
        if (offset > 1) return null;

        const isTop = offset === 0;

        const stackStyle =
          offset === 1
            ? {
                transform: [{ translateX: 14 }],
                opacity: 0.85,
                zIndex: 1,
              }
            : { zIndex: 3 };

        return (
          <Animated.View
            key={card.id}
            style={[
              styles.heroImageContainer,
              styles.stackedCard,
              stackStyle,
              isTop && {
                transform: [...pan.getTranslateTransform(), { rotate }],
              },
            ]}
            {...(isTop ? panResponder.panHandlers : {})}
          >
            <Image
              source={{ uri: card.uri }}
              style={styles.heroImage}
              resizeMode="cover"
            />

            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.65)']}
              style={styles.imageGradient}
            />

            <View style={styles.imageBadge}>
              <Text style={styles.imageBadgeText}>{card.badge}</Text>
            </View>
            {isTop && (
              <View style={styles.handmadeBadge}>
                <Text style={styles.handmadeText}>Handmade by real people</Text>
                <Text style={styles.star}>✦</Text>
              </View>
            )}
          </Animated.View>
        );
      })}
      <View style={styles.stackDots}>
        {heroCards.map((card, index) => (
          <View
            key={card.id}
            style={[
              styles.stackDot,
              index === activeIndex && styles.stackDotActive,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroWrapper: {
    width: '100%',
    height: 145,
    marginTop: 14,
    marginBottom: 14,
    position: 'relative',
  },
  heroImageContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.primarySoft,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  stackedCard: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  stackDots: {
    position: 'absolute',
    top: 10,
    right: 12,
    flexDirection: 'row',
    gap: 4,
    zIndex: 5,
  },
  stackDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  stackDotActive: {
    backgroundColor: COLORS.white,
    width: 12,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  imageGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '65%',
  },
  imageBadge: {
    position: 'absolute',
    top: 9,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.42)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  imageBadgeText: {
    fontSize: 8,
    color: COLORS.white,
    fontWeight: '700',
    letterSpacing: 1,
  },
  handmadeBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(255,248,245,0.97)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 10,
    elevation: 6,
  },
  handmadeText: {
    color: COLORS.primary,
    fontSize: 12,
    fontStyle: 'italic',
    fontWeight: '600',
  },
  star: {
    color: COLORS.primary,
    fontSize: 11,
    marginLeft: 5,
  },
});

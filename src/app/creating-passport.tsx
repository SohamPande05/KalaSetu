import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing, SafeAreaView, StatusBar, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const COLORS = {
  background: '#FFF8F5',
  primary: '#9F3C16',
  primarySoft: '#FFEDE4',
  text: '#251911',
};

export default function CreatingPassportScreen() {
  const router = useRouter();
  const [textIndex, setTextIndex] = useState(0);
  
  const texts = [
    "Verifying Artisan Details...",
    "Generating Digital Identity...",
    "Stamping Craft Passport..."
  ];

  const scaleValue = useRef(new Animated.Value(1)).current;
  const rotateValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleValue, {
          toValue: 1.1,
          duration: 400,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(scaleValue, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        })
      ])
    ).start();

    Animated.loop(
      Animated.timing(rotateValue, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: true,
        easing: Easing.linear,
      })
    ).start();

    const interval = setInterval(() => {
      setTextIndex((prev) => {
        if (prev < texts.length - 1) return prev + 1;
        return prev;
      });
    }, 600); // changes text every 600ms

    // As requested: shorter animation time. Total 2 seconds.
    const timeout = setTimeout(() => {
      router.replace('/craft-passport');
    }, 2000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  const spin = rotateValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        
        <Animated.View style={[styles.wheelContainer, { transform: [{ scale: scaleValue }] }]}>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
             <MaterialCommunityIcons name="weather-sunny" size={110} color={COLORS.primary} opacity={0.15} />
          </Animated.View>
          <View style={styles.centerIcon}>
             <MaterialCommunityIcons name="shield-check" size={44} color={COLORS.primary} />
          </View>
        </Animated.View>

        <Text style={styles.text}>{texts[textIndex]}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  centerIcon: {
    position: 'absolute',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  }
});

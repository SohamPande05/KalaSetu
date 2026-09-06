import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Dimensions,
  Alert,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import HeroCardStack from '../components/hero-card-stack';

const COLORS = {
  background: '#FFF8F5',
  surface: '#FFF8F3',
  white: '#FFFFFF',
  primary: '#9F3C16',
  primaryDark: '#7F2500',
  primarySoft: '#FFEDE4',
  sage: '#3F665C',
  sageSoft: '#EDF5F2',
  text: '#251911',
  textSecondary: '#57423B',
  border: '#DEC0B7',
  sageBorder: '#C1EBDD',
  overlay: 'rgba(37,25,17,0.45)',
};

type Language = {
  native: string;
  english: string;
};

const languages: Language[] = [
  { native: 'English', english: 'English' },
  { native: 'অসমীয়া', english: 'Assamese' },
  { native: 'বাংলা', english: 'Bengali' },
  { native: 'बड़ो', english: 'Bodo' },
  { native: 'डोगरी', english: 'Dogri' },
  { native: 'ગુજરાતી', english: 'Gujarati' },
  { native: 'हिन्दी', english: 'Hindi' },
  { native: 'ಕನ್ನಡ', english: 'Kannada' },
  { native: 'कॉशुर / کٲشُر', english: 'Kashmiri' },
  { native: 'कोंकणी', english: 'Konkani' },
  { native: 'मैथिली', english: 'Maithili' },
  { native: 'മലയാളം', english: 'Malayalam' },
  { native: 'মৈতৈলোন্', english: 'Manipuri' },
  { native: 'मराठी', english: 'Marathi' },
  { native: 'नेपाली', english: 'Nepali' },
  { native: 'ଓଡ଼ିଆ', english: 'Odia' },
  { native: 'ਪੰਜਾਬੀ', english: 'Punjabi' },
  { native: 'संस्कृतम्', english: 'Sanskrit' },
  { native: 'ᱥᱟᱱᱛᱟᱲᱤ', english: 'Santali' },
  { native: 'سنڌي', english: 'Sindhi' },
  { native: 'தமிழ்', english: 'Tamil' },
  { native: 'తెలుగు', english: 'Telugu' },
];

export default function HomeScreen() {
  const router = useRouter();

  const [selectedLanguage, setSelectedLanguage] = useState<Language>(
    languages.find((l) => l.english === 'English') ?? languages[0]
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const filteredLanguages = useMemo(() => {
    if (!searchText.trim()) return languages;
    const query = searchText.trim().toLowerCase();
    return languages.filter(
      (language) =>
        language.english.toLowerCase().includes(query) ||
        language.native.includes(searchText.trim())
    );
  }, [searchText]);

  const handleSelectLanguage = (language: Language) => {
    setSelectedLanguage(language);
    setDropdownOpen(false);
    setSearchText('');
  };

  const handleArtisan = () => {
    router.push('/artisan-login');
  };

  const handleCustomer = () => {
    router.push('/customer-login');
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.backgroundDecor, { pointerEvents: 'none' as any, zIndex: -1 }]}>
        <View style={styles.orangeGlow} />
        <View style={styles.greenGlow} />

        <MaterialCommunityIcons
          name="flower-outline"
          size={90}
          color={COLORS.primary}
          style={styles.topFlower}
        />

        <MaterialCommunityIcons
          name="leaf"
          size={75}
          color={COLORS.sage}
          style={styles.leftLeaf}
        />

        <MaterialCommunityIcons
          name="rhombus-outline"
          size={100}
          color={COLORS.primary}
          style={styles.bottomPattern}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons
              name="hand-heart-outline"
              size={27}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.logoText}>KalaSetu</Text>

          <Text style={styles.tagline}>
            Connecting handmade craft with the world.
          </Text>

          <Pressable
            onPress={() => setDropdownOpen(true)}
            style={({ pressed }) => [
              styles.languageDropdownButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <MaterialCommunityIcons
              name="translate"
              size={14}
              color={COLORS.primary}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.languageDropdownText}>
              {selectedLanguage.native}
            </Text>
            <Text style={styles.languageDropdownSubtext}>
              {' '}
              · {selectedLanguage.english}
            </Text>
            <MaterialCommunityIcons
              name="chevron-down"
              size={16}
              color={COLORS.textSecondary}
              style={{ marginLeft: 4 }}
            />
          </Pressable>
        </View>

        <HeroCardStack />

        <View style={styles.roleSection}>
          <Text style={styles.heading}>How will you use KalaSetu?</Text>
          <Text style={styles.subheading}>Choose your role to get started.</Text>

          <RoleCard
            type="artisan"
            title="I'm an Artisan"
            description="Sell your handmade craft and reach more buyers."
            label="SELLER"
            icon="palette-outline"
            buttonText="Continue as Artisan"
            onPress={handleArtisan}
          />

          <RoleCard
            type="customer"
            title="I'm a Customer"
            description="Discover handmade products directly from artisans."
            label="BUYER"
            icon="shopping-outline"
            buttonText="Continue as Customer"
            onPress={handleCustomer}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Already have an account? Choose your role above.
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={dropdownOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownOpen(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setDropdownOpen(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose your language</Text>
              <Pressable onPress={() => setDropdownOpen(false)} hitSlop={8}>
                <MaterialCommunityIcons
                  name="close"
                  size={20}
                  color={COLORS.textSecondary}
                />
              </Pressable>
            </View>

            <View style={styles.searchBox}>
              <MaterialCommunityIcons
                name="magnify"
                size={16}
                color={COLORS.textSecondary}
              />
              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Search language"
                placeholderTextColor={COLORS.textSecondary}
                style={styles.searchInput}
              />
            </View>

            <FlatList
              data={filteredLanguages}
              keyExtractor={(item) => item.english}
              style={styles.languageList}
              keyboardShouldPersistTaps="handled"
              ItemSeparatorComponent={() => (
                <View style={styles.languageSeparator} />
              )}
              ListEmptyComponent={
                <Text style={styles.emptyResultText}>No languages found.</Text>
              }
              renderItem={({ item }) => {
                const active = item.english === selectedLanguage.english;
                return (
                  <Pressable
                    onPress={() => handleSelectLanguage(item)}
                    style={({ pressed }) => [
                      styles.languageRowItem,
                      active && styles.languageRowItemActive,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <View>
                      <Text
                        style={[
                          styles.languageRowNative,
                          active && styles.languageRowTextActive,
                        ]}
                      >
                        {item.native}
                      </Text>
                      <Text
                        style={[
                          styles.languageRowEnglish,
                          active && styles.languageRowTextActive,
                        ]}
                      >
                        {item.english}
                      </Text>
                    </View>
                    {active && (
                      <MaterialCommunityIcons
                        name="check-circle"
                        size={18}
                        color={COLORS.primary}
                      />
                    )}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

type RoleCardProps = {
  type: 'artisan' | 'customer';
  title: string;
  description: string;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  buttonText: string;
  onPress: () => void;
};

function RoleCard({
  type,
  title,
  description,
  label,
  icon,
  buttonText,
  onPress,
}: RoleCardProps) {
  const artisan = type === 'artisan';

  return (
    <View
      style={[
        styles.roleCard,
        artisan ? styles.artisanCard : styles.customerCard,
      ]}
    >
      <View style={styles.cardTopRow}>
        <View style={styles.cardLeft}>
          <View
            style={[
              styles.cardIcon,
              artisan ? styles.artisanIcon : styles.customerIcon,
            ]}
          >
            <MaterialCommunityIcons
              name={icon}
              size={20}
              color={artisan ? COLORS.primary : COLORS.sage}
            />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardDescription} numberOfLines={2}>
              {description}
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.roleLabel,
            artisan ? styles.sellerLabel : styles.buyerLabel,
          ]}
        >
          <Text
            style={[
              styles.roleLabelText,
              artisan ? styles.sellerText : styles.buyerText,
            ]}
          >
            {label}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.continueButton,
          artisan ? styles.artisanButton : styles.customerButton,
          pressed && styles.buttonPressed,
        ]}
      >
        <Text
          style={[
            styles.buttonText,
            !artisan && styles.customerButtonText,
          ]}
        >
          {buttonText}
        </Text>
        <MaterialCommunityIcons
          name="arrow-right"
          size={18}
          color={artisan ? COLORS.white : COLORS.primary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
  },
  backgroundDecor: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  orangeGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    right: -80,
    top: -70,
    backgroundColor: '#9F3C16',
    opacity: 0.035,
  },
  greenGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    left: -100,
    top: 300,
    backgroundColor: COLORS.sage,
    opacity: 0.04,
  },
  topFlower: {
    position: 'absolute',
    right: 4,
    top: 30,
    opacity: 0.08,
  },
  leftLeaf: {
    position: 'absolute',
    left: -18,
    top: 330,
    opacity: 0.13,
    transform: [{ rotate: '-25deg' }],
  },
  bottomPattern: {
    position: 'absolute',
    right: -25,
    bottom: 30,
    opacity: 0.07,
  },
  header: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFF6F0',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  logoText: {
    fontSize: 25,
    color: COLORS.primary,
    fontWeight: '700',
    marginTop: 4,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  languageDropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(255,255,255,0.75)',
    marginTop: 10,
  },
  languageDropdownText: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '700',
  },
  languageDropdownSubtext: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalCard: {
    width: '100%',
    maxHeight: '75%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 16,
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    padding: 0,
  },
  languageList: {
    maxHeight: 420,
  },
  languageSeparator: {
    height: 1,
    backgroundColor: COLORS.surface,
  },
  languageRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 10,
  },
  languageRowItemActive: {
    backgroundColor: COLORS.primarySoft,
  },
  languageRowNative: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  languageRowEnglish: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  languageRowTextActive: {
    color: COLORS.primary,
  },
  emptyResultText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 12,
    paddingVertical: 20,
  },
  roleSection: {
    marginTop: 25,
  },
  heading: {
    textAlign: 'center',
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  subheading: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  roleCard: {
    width: '100%',
    borderRadius: 18,
    padding: 13,
    marginTop: 11,
    borderWidth: 1,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  artisanCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  customerCard: {
    backgroundColor: '#F8FDFB',
    borderColor: COLORS.sageBorder,
    shadowColor: COLORS.sage,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  cardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  cardIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  artisanIcon: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  customerIcon: {
    backgroundColor: COLORS.sageSoft,
    borderWidth: 1,
    borderColor: COLORS.sageBorder,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardDescription: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 15,
  },
  roleLabel: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    marginLeft: 7,
  },
  sellerLabel: {
    backgroundColor: 'rgba(159,60,22,0.08)',
    borderColor: 'rgba(159,60,22,0.15)',
  },
  buyerLabel: {
    backgroundColor: 'rgba(63,102,92,0.08)',
    borderColor: 'rgba(63,102,92,0.15)',
  },
  roleLabelText: {
    fontSize: 8.5,
    fontWeight: '700',
    letterSpacing: 1,
  },
  sellerText: {
    color: COLORS.primary,
  },
  buyerText: {
    color: COLORS.sage,
  },
  continueButton: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  artisanButton: {
    backgroundColor: COLORS.primary,
  },
  customerButton: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  customerButtonText: {
    color: COLORS.primary,
  },
  buttonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  footer: {
    alignItems: 'center',
    marginTop: 12,
  },
  footerText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    opacity: 0.85,
  },
});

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
  TextInput,
  Modal,
  FlatList,
  KeyboardAvoidingView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const COLORS = {
  background: '#FFF8F5',
  surface: '#FFFFFF',
  text: '#251911',
  textMuted: '#57423B',
  primary: '#9F3C16',
  primaryDark: '#7F2500',
  primarySoft: '#FBECE5',
  sage: '#3F665C',
  sageSoft: '#BEE9DC',
  sageLight: '#E8F5F1',
  border: '#DEC0B7',
  borderLight: '#F0E2DC',
  inputBg: '#FCF8F6',
  overlay: 'rgba(37,25,17,0.45)',
};

const CRAFT_OPTIONS = [
  { value: 'pottery', label: 'Pottery & Terracotta Craft' },
  { value: 'handloom', label: 'Handloom & Weaving' },
  { value: 'jewellery', label: 'Traditional Jewellery' },
  { value: 'wood', label: 'Wood Carving & Marquetry' },
  { value: 'metal', label: 'Metal Craft & Brassware' },
  { value: 'embroidery', label: 'Embroidery & Needlecraft' },
  { value: 'painting', label: 'Folk Painting (Madhubani / Warli)' },
  { value: 'leather', label: 'Leather Craft' },
  { value: 'bamboo', label: 'Bamboo & Cane Weaving' },
  { value: 'stone', label: 'Stone Craft & Sculpting' },
  { value: 'other', label: 'Other Traditional Craft' },
];

const EXPERIENCE_OPTIONS = [
  { value: 'less-1', label: 'Less than 1 year (New Learner)' },
  { value: '1-3', label: '1–3 years' },
  { value: '3-5', label: '3–5 years' },
  { value: '5-10', label: '5–10 years' },
  { value: '10+', label: '10+ years (Master Craftsperson)' },
];

const STATE_OPTIONS = [
  { value: 'maharashtra', label: 'Maharashtra' },
  { value: 'rajasthan', label: 'Rajasthan' },
  { value: 'gujarat', label: 'Gujarat' },
  { value: 'uttar_pradesh', label: 'Uttar Pradesh' },
  { value: 'madhya_pradesh', label: 'Madhya Pradesh' },
  { value: 'west_bengal', label: 'West Bengal' },
  { value: 'tamil_nadu', label: 'Tamil Nadu' },
  { value: 'karnataka', label: 'Karnataka' },
  { value: 'kerala', label: 'Kerala' },
  { value: 'odisha', label: 'Odisha' },
  { value: 'assam', label: 'Assam' },
  { value: 'other', label: 'Other State / UT' },
];

export default function ArtisanRegistrationScreen() {
  const router = useRouter();

  // Form State
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [craftType, setCraftType] = useState('');
  const [experience, setExperience] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [craftStory, setCraftStory] = useState('');

  // Dropdown Modals State
  const [activeDropdown, setActiveDropdown] = useState<'craft' | 'experience' | 'state' | null>(null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/artisan-login');
    }
  };

  const handleCreateProfile = () => {
    // In a real app, we would validate and submit the data
    router.replace('/creating-passport');
  };

  const renderDropdownModal = (
    type: 'craft' | 'experience' | 'state',
    title: string,
    options: { value: string; label: string }[],
    selectedValue: string,
    onSelect: (value: string) => void
  ) => (
    <Modal
      visible={activeDropdown === type}
      transparent
      animationType="fade"
      onRequestClose={() => setActiveDropdown(null)}
    >
      <Pressable style={styles.modalOverlay} onPress={() => setActiveDropdown(null)}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <Pressable onPress={() => setActiveDropdown(null)} hitSlop={8}>
              <MaterialCommunityIcons name="close" size={20} color={COLORS.textMuted} />
            </Pressable>
          </View>
          <FlatList
            data={options}
            keyExtractor={(item) => item.value}
            style={{ maxHeight: 400 }}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item }) => {
              const active = item.value === selectedValue;
              return (
                <Pressable
                  style={[styles.dropdownItem, active && styles.dropdownItemActive]}
                  onPress={() => {
                    onSelect(item.value);
                    setActiveDropdown(null);
                  }}
                >
                  <Text style={[styles.dropdownItemText, active && styles.dropdownItemTextActive]}>
                    {item.label}
                  </Text>
                  {active && <MaterialCommunityIcons name="check" size={18} color={COLORS.primary} />}
                </Pressable>
              );
            }}
          />
        </View>
      </Pressable>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      {/* Background Motifs */}
      <View style={[StyleSheet.absoluteFillObject, { zIndex: -1, pointerEvents: 'none' }]}>
        <MaterialCommunityIcons name="target" size={240} color={COLORS.primary} style={styles.motifTopRight} />
        <MaterialCommunityIcons name="leaf" size={180} color={COLORS.sage} style={styles.motifMiddleLeft} />
        <MaterialCommunityIcons name="rhombus-outline" size={200} color={COLORS.primary} style={styles.motifBottomRight} />
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={handleBack} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.text} />
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            <View style={styles.headerCenter}>
              <View style={styles.logoBox}>
                <MaterialCommunityIcons name="hand-heart-outline" size={16} color={COLORS.primary} />
              </View>
              <Text style={styles.headerTitle}>KalaSetu</Text>
            </View>
            <View style={{ width: 60 }} />
          </View>

          {/* Hero Section */}
          <View style={styles.heroSection}>
            <View style={styles.badgeContainer}>
              <View style={styles.badgeDot} />
              <Text style={styles.badgeText}>ARTISAN PROFILE</Text>
            </View>
            <Text style={styles.mainTitle}>Create your Artisan Profile</Text>
            <Text style={styles.subtitle}>Tell us about yourself and your craft.</Text>
            
            <View style={styles.handwrittenStamp}>
              <Text style={styles.handwrittenText}>✦ Handcrafted with pride • Authentic Maker ✦</Text>
            </View>
          </View>

          {/* Photo Upload Card */}
          <View style={styles.photoUploadCard}>
            <View style={styles.photoUploadDecor} />
            <Pressable style={styles.photoUploadCircle}>
              <View style={styles.photoUploadIconBox}>
                <MaterialCommunityIcons name="camera-outline" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.photoUploadText}>Add Photo</Text>
              <View style={styles.photoUploadPlus}>
                <MaterialCommunityIcons name="plus" size={14} color={COLORS.surface} />
              </View>
            </Pressable>
            <View style={styles.photoUploadInfo}>
              <View style={styles.photoUploadTitleRow}>
                <Text style={styles.photoUploadTitle}>Artisan Photo</Text>
                <View style={styles.recommendedBadge}>
                  <Text style={styles.recommendedText}>Recommended</Text>
                </View>
              </View>
              <Text style={styles.photoUploadDesc}>
                Help customers know the maker behind the craft. A photo in your workshop builds immediate trust.
              </Text>
            </View>
          </View>

          {/* Main Form Card */}
          <View style={styles.formCard}>
            {/* Section 1 */}
            <View style={styles.formSection}>
              <View style={styles.sectionHeader}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <Text style={styles.sectionTitle}>About You</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Full Name <Text style={styles.required}>*</Text></Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your full name"
                    placeholderTextColor={COLORS.textMuted}
                    value={fullName}
                    onChangeText={setFullName}
                  />
                  <MaterialCommunityIcons name="account-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mobile Number <Text style={styles.required}>*</Text></Text>
                <View style={styles.mobileInputWrapper}>
                  <View style={styles.countryCode}>
                    <Text style={styles.countryCodeText}>🇮🇳 +91</Text>
                  </View>
                  <TextInput
                    style={[styles.input, styles.mobileInput]}
                    placeholder="Enter mobile number"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="phone-pad"
                    value={mobileNumber}
                    onChangeText={setMobileNumber}
                  />
                </View>
                <View style={styles.helperTextRow}>
                  <MaterialCommunityIcons name="shield-check-outline" size={14} color={COLORS.sage} />
                  <Text style={styles.helperText}>We'll use this number to keep your account secure via OTP.</Text>
                </View>
              </View>
            </View>

            {/* Section 2 */}
            <View style={styles.formSection}>
              <View style={styles.sectionHeader}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <Text style={styles.sectionTitle}>Your Craft</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Craft / Art Form <Text style={styles.required}>*</Text></Text>
                <Pressable style={styles.dropdownButton} onPress={() => setActiveDropdown('craft')}>
                  <Text style={[styles.dropdownButtonText, !craftType && styles.dropdownPlaceholder]}>
                    {CRAFT_OPTIONS.find(o => o.value === craftType)?.label || 'Select your craft'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.primary} />
                </Pressable>
                <Text style={styles.helperTextPlain}>Buyers can filter and discover your products through this craft category.</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Years of Experience <Text style={styles.required}>*</Text></Text>
                <Pressable style={styles.dropdownButton} onPress={() => setActiveDropdown('experience')}>
                  <Text style={[styles.dropdownButtonText, !experience && styles.dropdownPlaceholder]}>
                    {EXPERIENCE_OPTIONS.find(o => o.value === experience)?.label || 'Select experience'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.primary} />
                </Pressable>
              </View>
            </View>

            {/* Section 3 */}
            <View style={styles.formSection}>
              <View style={styles.sectionHeader}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <Text style={styles.sectionTitle}>Where You Create</Text>
              </View>

              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>State <Text style={styles.required}>*</Text></Text>
                  <Pressable style={styles.dropdownButton} onPress={() => setActiveDropdown('state')}>
                    <Text style={[styles.dropdownButtonText, !state && styles.dropdownPlaceholder]}>
                      {STATE_OPTIONS.find(o => o.value === state)?.label || 'Select state'}
                    </Text>
                    <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.primary} />
                  </Pressable>
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>District / City <Text style={styles.required}>*</Text></Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter district"
                    placeholderTextColor={COLORS.textMuted}
                    value={district}
                    onChangeText={setDistrict}
                  />
                </View>
              </View>
            </View>

            {/* Section 4 */}
            <View style={styles.formSection}>
              <View style={styles.storyHeader}>
                <View style={styles.storyHeaderLeft}>
                  <Text style={styles.sectionTitle}>Tell us about your craft</Text>
                  <View style={styles.optionalBadge}>
                    <Text style={styles.optionalText}>Optional</Text>
                  </View>
                </View>
                <Text style={styles.charCount}>{craftStory.length} / 300</Text>
              </View>
              <Text style={styles.helperTextPlain}>Share a little about your craft, tradition, family heritage, or what makes your handmade work special.</Text>
              
              <TextInput
                style={styles.textArea}
                placeholder="Share a little about your craft, tradition, or what makes your work special..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                numberOfLines={4}
                maxLength={300}
                value={craftStory}
                onChangeText={setCraftStory}
                textAlignVertical="top"
              />
            </View>

          </View>

          {/* Primary Action Button */}
          <Pressable 
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.submitButtonPressed
            ]}
            onPress={handleCreateProfile}
          >
            <Text style={styles.submitButtonText}>Create Artisan Profile</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color={COLORS.surface} />
          </Pressable>

          {/* Footer Note */}
          <View style={styles.securityFooter}>
            <View style={styles.securityBadge}>
              <MaterialCommunityIcons name="shield-lock-outline" size={14} color={COLORS.sage} />
              <Text style={styles.securityText}>Your information is safe and only used to build your artisan profile.</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Render Dropdown Modals */}
      {renderDropdownModal('craft', 'Craft / Art Form', CRAFT_OPTIONS, craftType, setCraftType)}
      {renderDropdownModal('experience', 'Years of Experience', EXPERIENCE_OPTIONS, experience, setExperience)}
      {renderDropdownModal('state', 'State', STATE_OPTIONS, state, setState)}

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
    flexGrow: 1,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  motifTopRight: {
    position: 'absolute',
    top: -40,
    right: -80,
    opacity: 0.05,
  },
  motifMiddleLeft: {
    position: 'absolute',
    top: 360,
    left: -70,
    opacity: 0.08,
    transform: [{ rotate: '45deg' }],
  },
  motifBottomRight: {
    position: 'absolute',
    bottom: -60,
    right: -40,
    opacity: 0.05,
    transform: [{ rotate: '15deg' }],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(242, 221, 212, 0.6)',
    marginBottom: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 4,
    marginLeft: -4,
  },
  backText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 183, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 183, 0.8)',
    marginBottom: 10,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  handwrittenStamp: {
    marginTop: 10,
  },
  handwrittenText: {
    fontSize: 12,
    color: COLORS.primary,
    fontStyle: 'italic',
    opacity: 0.8,
  },
  photoUploadCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  photoUploadDecor: {
    position: 'absolute',
    right: -24,
    bottom: -24,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.primarySoft,
    opacity: 0.4,
  },
  photoUploadCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FAF3F0',
    borderWidth: 2,
    borderColor: 'rgba(159, 60, 22, 0.5)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  photoUploadIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  photoUploadText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  photoUploadPlus: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoUploadInfo: {
    flex: 1,
  },
  photoUploadTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  photoUploadTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  recommendedBadge: {
    backgroundColor: COLORS.sageLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.sageSoft,
  },
  recommendedText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.sage,
  },
  photoUploadDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    marginBottom: 20,
  },
  formSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    marginBottom: 16,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  required: {
    color: COLORS.primary,
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    width: '100%',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  inputIcon: {
    position: 'absolute',
    right: 14,
  },
  mobileInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCode: {
    backgroundColor: 'rgba(251, 236, 229, 0.7)',
    borderWidth: 1,
    borderRightWidth: 0,
    borderColor: COLORS.border,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    height: '100%',
    justifyContent: 'center',
  },
  countryCodeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  mobileInput: {
    flex: 1,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  helperTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  helperText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  helperTextPlain: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  dropdownButton: {
    width: '100%',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
  },
  dropdownPlaceholder: {
    color: COLORS.textMuted,
    opacity: 0.6,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  storyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  storyHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  optionalBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 183, 0.6)',
  },
  optionalText: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  charCount: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textMuted,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  textArea: {
    width: '100%',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
    minHeight: 100,
    marginTop: 8,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.28,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  submitButtonPressed: {
    transform: [{ scale: 0.98 }],
    backgroundColor: COLORS.primaryDark,
  },
  submitButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '700',
  },
  securityFooter: {
    alignItems: 'center',
    marginTop: 16,
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(232, 245, 241, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(190, 233, 220, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  securityText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
    paddingBottom: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  dropdownItemActive: {
    backgroundColor: COLORS.primarySoft,
  },
  dropdownItemText: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '500',
  },
  dropdownItemTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.borderLight,
  },
});

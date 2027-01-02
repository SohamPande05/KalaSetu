import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import { Colors as COLORS } from '@/constants/colors';
import { supabase } from '@/lib/supabase';

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

type CraftCategory = {
  id: string;
  name_en: string;
};

type Region = {
  id: string;
  state_name: string;
  district_name: string | null;
};

export default function ArtisanRegistrationScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [avatarUri, setAvatarUri] = useState('');
  const [avatarMimeType, setAvatarMimeType] = useState('image/jpeg');
  const [craftCategories, setCraftCategories] = useState<CraftCategory[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [craftTypeId, setCraftTypeId] = useState('');
  const [experience, setExperience] = useState('');
  const [stateName, setStateName] = useState('');
  const [regionId, setRegionId] = useState('');
  const [craftStory, setCraftStory] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<'craft' | 'state' | 'district' | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');

  const stateOptions = Array.from(new Set(regions.map((region) => region.state_name))).map(
    (name) => ({ value: name, label: name })
  );
  const districtOptions = regions
    .filter((region) => region.state_name === stateName)
    .map((region) => ({
      value: region.id,
      label: region.district_name || 'Other district',
    }));
  const selectedRegion = regions.find((region) => region.id === regionId);
  const isReady = !isLoading && !loadError && craftCategories.length > 0 && regions.length > 0;

  const loadOnboarding = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) {
        setLoadError(userError.message);
        return;
      }
      if (!userData.user) {
        router.replace('/artisan-login');
        return;
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('role, full_name, phone_number, avatar_url')
        .eq('id', userData.user.id)
        .maybeSingle();

      if (profileError) {
        setLoadError(profileError.message);
        return;
      }
      if (!profileData || profileData.role !== 'artisan') {
        router.replace('/artisan-login');
        return;
      }

      const { data: existingArtisan, error: artisanError } = await supabase
        .from('artisans')
        .select('id')
        .eq('id', userData.user.id)
        .maybeSingle();

      if (artisanError) {
        setLoadError(artisanError.message);
        return;
      }
      if (existingArtisan) {
        router.replace('/home');
        return;
      }

      const [categoriesResult, regionsResult] = await Promise.all([
        supabase.from('categories').select('id, name_en').order('name_en'),
        supabase.from('regions').select('id, state_name, district_name').order('state_name').order('district_name'),
      ]);

      if (categoriesResult.error) {
        setLoadError(categoriesResult.error.message);
        return;
      }
      if (regionsResult.error) {
        setLoadError(regionsResult.error.message);
        return;
      }
      if (!categoriesResult.data?.length || !regionsResult.data?.length) {
        setLoadError('Add craft categories and regions in Supabase, then retry.');
        return;
      }

      setFullName(profileData.full_name || '');
      setPhoneNumber(profileData.phone_number || '');
      setAvatarUri(profileData.avatar_url || '');
      setCraftCategories(categoriesResult.data);
      setRegions(regionsResult.data);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : 'Could not load artisan onboarding data.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadOnboarding();
  }, [loadOnboarding]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/artisan-login');
    }
  };

  const handlePickAvatar = async () => {
    setFormError('');
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setFormError('Allow photo library access to add your artisan photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];
      const mimeType = asset.mimeType || 'image/jpeg';
      if (!ALLOWED_AVATAR_TYPES[mimeType]) {
        setFormError('Please select a JPEG, PNG, or WebP image.');
        return;
      }
      if (asset.fileSize && asset.fileSize > AVATAR_MAX_BYTES) {
        setFormError('Profile photo must be 5 MB or smaller.');
        return;
      }

      setAvatarUri(asset.uri);
      setAvatarMimeType(mimeType);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not select photo.');
    }
  };

  const handleCreateProfile = async () => {
    setFormError('');

    const trimmedName = fullName.trim();
    const normalizedPhone = phoneNumber.replace(/\D/g, '');

    if (!trimmedName) {
      setFormError('Enter your full name.');
      return;
    }
    if (!/^\d{10}$/.test(normalizedPhone)) {
      setFormError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!craftTypeId || !regionId || !/^\d+$/.test(experience)) {
      setFormError('Choose a craft and location, and enter your years of experience.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) {
        setFormError(userError.message);
        return;
      }
      if (!userData.user) {
        setFormError('Your session expired. Sign in again to continue.');
        router.replace('/artisan-login');
        return;
      }

      const { data: currentProfile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userData.user.id)
        .maybeSingle();

      if (profileError) {
        setFormError(profileError.message);
        return;
      }
      if (currentProfile?.role !== 'artisan') {
        setFormError('Only an artisan account can create an artisan profile.');
        return;
      }

      let uploadedAvatarUrl: string | undefined;
      if (avatarUri && !avatarUri.startsWith('http')) {
        const ext = ALLOWED_AVATAR_TYPES[avatarMimeType] || 'jpg';
        const objectPath = `${userData.user.id}/avatar.${ext}`;
        const response = await fetch(avatarUri);
        const arrayBuffer = await response.arrayBuffer();
        if (arrayBuffer.byteLength > AVATAR_MAX_BYTES) {
          setFormError('Profile photo must be 5 MB or smaller.');
          return;
        }
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(objectPath, arrayBuffer, {
            contentType: avatarMimeType,
            upsert: true,
          });
        if (uploadError) {
          setFormError(`Could not upload photo: ${uploadError.message}`);
          return;
        }
        const { data: publicUrlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(objectPath);
        uploadedAvatarUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`;
      }

      const { error: profileUpdateError } = await supabase
        .from('profiles')
        .update({
          full_name: trimmedName,
          phone_number: normalizedPhone,
          ...(uploadedAvatarUrl ? { avatar_url: uploadedAvatarUrl } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq('id', userData.user.id);

      if (profileUpdateError) {
        setFormError(profileUpdateError.message);
        return;
      }

      const { error: insertError } = await supabase.from('artisans').insert({
        id: userData.user.id,
        craft_type_id: craftTypeId,
        region_id: regionId,
        experience_years: Number(experience),
        story: craftStory.trim() || null,
      });

      if (insertError) {
        setFormError(insertError.message);
        return;
      }

      router.replace('/creating-passport');
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Could not save your artisan profile.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderDropdownModal = (
    type: 'craft' | 'state' | 'district',
    title: string,
    options: readonly { value: string; label: string }[],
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
      <StatusBar barStyle="dark-content" />
      
      {/* Background Motifs */}
      <View style={[StyleSheet.absoluteFill, { zIndex: -1, pointerEvents: 'none' }]}>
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Select artisan profile photo"
              onPress={handlePickAvatar}
              style={styles.photoUploadCircle}
            >
              {avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={{ width: '100%', height: '100%', borderRadius: 44 }}
                  contentFit="cover"
                />
              ) : (
                <>
                  <View style={styles.photoUploadIconBox}>
                    <MaterialCommunityIcons name="camera-outline" size={20} color={COLORS.primary} />
                  </View>
                  <Text style={styles.photoUploadText}>Add Photo</Text>
                </>
              )}
              <View style={styles.photoUploadPlus}>
                <MaterialCommunityIcons name={avatarUri ? 'pencil' : 'plus'} size={14} color={COLORS.surface} />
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
                <TextInput
                  accessibilityLabel="Full name"
                  autoCapitalize="words"
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor={COLORS.textMuted}
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mobile Number <Text style={styles.required}>*</Text></Text>
                <TextInput
                  accessibilityLabel="10-digit Indian mobile number"
                  style={styles.input}
                  placeholder="10-digit mobile number"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phoneNumber}
                  onChangeText={(value) => setPhoneNumber(value.replace(/\D/g, '').slice(0, 10))}
                />
                <View style={styles.helperTextRow}>
                  <MaterialCommunityIcons name="shield-check-outline" size={14} color={COLORS.sage} />
                  <Text style={styles.helperText}>Used for your Craft Passport and buyer inquiries.</Text>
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
                <Pressable
                  disabled={!isReady}
                  style={styles.dropdownButton}
                  onPress={() => setActiveDropdown('craft')}
                >
                  <Text style={[styles.dropdownButtonText, !craftTypeId && styles.dropdownPlaceholder]}>
                    {craftCategories.find((option) => option.id === craftTypeId)?.name_en || 'Select your craft'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.primary} />
                </Pressable>
                <Text style={styles.helperTextPlain}>Buyers can filter and discover your products through this craft category.</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Years of Experience <Text style={styles.required}>*</Text></Text>
                <TextInput
                  accessibilityLabel="Years of experience"
                  style={styles.input}
                  placeholder="Enter a whole number"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="number-pad"
                  maxLength={3}
                  value={experience}
                  onChangeText={(value) => setExperience(value.replace(/\D/g, '').slice(0, 3))}
                />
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
                  <Pressable
                    disabled={!isReady}
                    style={styles.dropdownButton}
                    onPress={() => setActiveDropdown('state')}
                  >
                    <Text style={[styles.dropdownButtonText, !stateName && styles.dropdownPlaceholder]}>
                      {stateName || 'Select state'}
                    </Text>
                    <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.primary} />
                  </Pressable>
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>District / City <Text style={styles.required}>*</Text></Text>
                  <Pressable
                    accessibilityState={{ disabled: !stateName }}
                    disabled={!isReady || !stateName}
                    style={styles.dropdownButton}
                    onPress={() => setActiveDropdown('district')}
                  >
                    <Text style={[styles.dropdownButtonText, !regionId && styles.dropdownPlaceholder]}>
                      {selectedRegion?.district_name || (regionId ? 'Other district' : 'Select district')}
                    </Text>
                    <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.primary} />
                  </Pressable>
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

          {isLoading && (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={COLORS.primary} />
              <Text style={styles.helperText}>Loading your account and craft options...</Text>
            </View>
          )}
          {!!loadError && (
            <Text accessibilityRole="alert" style={styles.errorText}>
              {loadError}
            </Text>
          )}
          {!!loadError && !isLoading && (
            <Pressable onPress={loadOnboarding} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Retry loading</Text>
            </Pressable>
          )}
          {!!formError && (
            <Text accessibilityRole="alert" style={styles.errorText}>
              {formError}
            </Text>
          )}

          {/* Primary Action Button */}
          <Pressable 
            style={({ pressed }) => [
              styles.submitButton,
              pressed && !isSubmitting && isReady && styles.submitButtonPressed,
              (isSubmitting || !isReady) && styles.submitButtonDisabled,
            ]}
            onPress={handleCreateProfile}
            disabled={isSubmitting || !isReady}
          >
            {isSubmitting ? (
              <ActivityIndicator color={COLORS.surface} />
            ) : (
              <>
                <Text style={styles.submitButtonText}>Create Artisan Profile</Text>
                <MaterialCommunityIcons name="arrow-right" size={20} color={COLORS.surface} />
              </>
            )}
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
      {renderDropdownModal(
        'craft',
        'Craft / Art Form',
        craftCategories.map((category) => ({ value: category.id, label: category.name_en })),
        craftTypeId,
        setCraftTypeId
      )}
      {renderDropdownModal('state', 'State', stateOptions, stateName, (value) => {
        setStateName(value);
        setRegionId('');
      })}
      {renderDropdownModal('district', 'District / City', districtOptions, regionId, setRegionId)}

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
  accountValue: {
    width: '100%',
    backgroundColor: COLORS.sageSoft,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textSecondary,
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
  submitButtonDisabled: {
    opacity: 0.65,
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
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginBottom: 8,
  },
  retryButton: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  retryButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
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

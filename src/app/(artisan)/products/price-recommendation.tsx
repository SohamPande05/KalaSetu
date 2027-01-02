import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors as COLORS } from '@/constants/colors';
import { DetailHeader } from '@/components/ui';
import { parseProductDraft } from '@/lib/digitalize';
import { parseProductPhotos, parseProductRecording } from '@/lib/product-media';
import { saveProductDraft } from '@/lib/products';
import {
  calculateCostBasedEstimate,
  DEFAULT_PRICING_INPUTS,
  formatInr,
  parseNumericInput,
} from '@/lib/pricing';

const BAR_COLORS: Record<'materials' | 'labor' | 'packaging' | 'margin', string> = {
  materials: COLORS.secondary,
  labor: COLORS.primary,
  packaging: '#8A726A',
  margin: COLORS.tertiary,
};

export default function PriceRecommendationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    photos?: string | string[];
    recording?: string | string[];
    draft?: string | string[];
    price?: string | string[];
    categoryId?: string | string[];
  }>();

  const { photos, error: photosError } = parseProductPhotos(params.photos);
  const { recording, error: recordingError } = parseProductRecording(params.recording);
  const { draft, error: draftError } = parseProductDraft(params.draft);
  const categoryId = (Array.isArray(params.categoryId) ? params.categoryId[0] : params.categoryId) ?? '';
  const initialPrice = (Array.isArray(params.price) ? params.price[0] : params.price) ?? '';
  const missingMediaOrDraft = !!(photosError || recordingError || draftError || !recording || !draft);

  // Cost-based calculator inputs (artisan-provided)
  const [materialText, setMaterialText] = useState('');
  const [laborHoursText, setLaborHoursText] = useState('');
  const [hourlyRateText, setHourlyRateText] = useState(String(DEFAULT_PRICING_INPUTS.hourlyRate));
  const [packagingText, setPackagingText] = useState('');
  const [marginText, setMarginText] = useState(String(DEFAULT_PRICING_INPUTS.marginPercent));

  // Artisan-controlled final price (never silently overwritten by the estimate)
  const [chosenPriceText, setChosenPriceText] = useState(initialPrice.replace(/\D/g, ''));
  const [whyExpanded, setWhyExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const estimate = useMemo(
    () =>
      calculateCostBasedEstimate({
        materialCost: parseNumericInput(materialText),
        laborHours: parseNumericInput(laborHoursText),
        hourlyRate: parseNumericInput(hourlyRateText),
        packagingAndShipping: parseNumericInput(packagingText),
        marginPercent: parseNumericInput(marginText),
      }),
    [materialText, laborHoursText, hourlyRateText, packagingText, marginText]
  );

  const chosenPrice = chosenPriceText.trim() ? Number(chosenPriceText) : 0;
  const isBelowBaseCost = estimate.isValid && chosenPrice > 0 && chosenPrice < estimate.baseCost;

  const adjustPrice = (delta: number) => {
    const base = chosenPrice > 0 ? chosenPrice : estimate.suggestedPrice;
    const next = Math.max(0, base + delta);
    setChosenPriceText(next > 0 ? String(next) : '');
    setErrorMessage('');
  };

  const handleUseSuggested = () => {
    if (!estimate.isValid) return;
    setChosenPriceText(String(estimate.suggestedPrice));
    setErrorMessage('');
  };

  const handleSaveDraft = async () => {
    if (missingMediaOrDraft || !draft || !recording || isSaving) return;
    setErrorMessage('');

    if (!categoryId) {
      setErrorMessage('Go back to Review and select a catalog category before saving.');
      return;
    }

    const numericPrice = chosenPriceText.trim() ? Number(chosenPriceText) : null;
    if (numericPrice !== null && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      setErrorMessage('Enter a valid selling price greater than ₹0, or leave it blank.');
      return;
    }

    setIsSaving(true);
    try {
      const saved = await saveProductDraft({
        photos,
        recording,
        draft,
        categoryId,
        priceMin: numericPrice,
        priceMax: numericPrice,
      });
      router.replace({
        pathname: '/products/[id]',
        params: { id: saved.id },
      } as any);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not save your product draft.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <DetailHeader
        title="Fair Pricing Guide"
        subtitle="पायरी ५: योग्य किंमत ठरवा"
        leftIconName="arrow-left"
        onLeftPress={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.introSection}>
          <View style={styles.badge}>
            <MaterialCommunityIcons name="calculator-variant-outline" size={16} color={COLORS.secondary} />
            <Text style={styles.badgeText}>Cost-Based Baseline</Text>
          </View>
          <Text style={styles.headingTitle}>Price your craft fairly</Text>
          <Text style={styles.headingSubtitle}>
            Enter your real costs to see a transparent estimate. Guidance only — you always choose the final price.
          </Text>
        </View>

        {/* Real Product Snapshot */}
        <View style={styles.snapshotCard}>
          {photos[0] ? (
            <Image source={{ uri: photos[0].uri }} style={styles.snapshotThumb} contentFit="cover" />
          ) : (
            <View style={[styles.snapshotThumb, styles.thumbPlaceholder]}>
              <MaterialCommunityIcons name="image-outline" size={24} color={COLORS.textMuted} />
            </View>
          )}
          <View style={styles.snapshotMeta}>
            <Text style={styles.snapshotTag}>{draft?.category || 'Product Draft'}</Text>
            <Text style={styles.snapshotTitle} numberOfLines={1}>
              {draft?.title || 'Untitled Craft'}
            </Text>
            <Text style={styles.snapshotDetail}>
              {photos.length} photo(s) • Saved as private draft until you publish
            </Text>
          </View>
        </View>

        {/* Cost Inputs */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Costs</Text>

          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>Raw materials (₹)</Text>
            <TextInput
              accessibilityLabel="Raw materials cost in rupees"
              style={styles.input}
              keyboardType="decimal-pad"
              placeholder="e.g. 250"
              placeholderTextColor={COLORS.textMuted}
              value={materialText}
              onChangeText={setMaterialText}
            />
          </View>

          <View style={styles.twoCol}>
            <View style={styles.col}>
              <Text style={styles.inputLabel}>Work time (hours)</Text>
              <TextInput
                accessibilityLabel="Labor hours"
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="e.g. 4"
                placeholderTextColor={COLORS.textMuted}
                value={laborHoursText}
                onChangeText={setLaborHoursText}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.inputLabel}>Rate per hour (₹)</Text>
              <TextInput
                accessibilityLabel="Hourly labor rate in rupees"
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="100"
                placeholderTextColor={COLORS.textMuted}
                value={hourlyRateText}
                onChangeText={setHourlyRateText}
              />
            </View>
          </View>

          <View style={styles.twoCol}>
            <View style={styles.col}>
              <Text style={styles.inputLabel}>Packaging & shipping (₹)</Text>
              <TextInput
                accessibilityLabel="Packaging and shipping cost in rupees"
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="e.g. 60"
                placeholderTextColor={COLORS.textMuted}
                value={packagingText}
                onChangeText={setPackagingText}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.inputLabel}>Target margin (%)</Text>
              <TextInput
                accessibilityLabel="Target profit margin percentage"
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="20"
                placeholderTextColor={COLORS.textMuted}
                value={marginText}
                onChangeText={setMarginText}
              />
            </View>
          </View>
        </View>

        {/* Transparent Estimate */}
        <View style={styles.recommendationCard}>
          <Text style={styles.recommendationBadgeText}>SUGGESTED SELLING RANGE</Text>
          <Text style={styles.priceRangeValue}>
            {estimate.isValid
              ? `${formatInr(estimate.rangeMin)} – ${formatInr(estimate.rangeMax)}`
              : 'Enter costs above'}
          </Text>
          {estimate.isValid && (
            <>
              <Text style={styles.priceSub}>
                Base cost: {formatInr(estimate.baseCost)} • Target ({estimate.marginPercent}% margin):{' '}
                {formatInr(estimate.suggestedPrice)}
              </Text>
              <Pressable style={styles.useSuggestedBtn} onPress={handleUseSuggested}>
                <MaterialCommunityIcons name="check" size={16} color={COLORS.secondary} />
                <Text style={styles.useSuggestedText}>
                  Use {formatInr(estimate.suggestedPrice)} as my price
                </Text>
              </Pressable>
            </>
          )}
        </View>

        {/* Breakdown Bars */}
        {estimate.isValid && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Fair Cost Breakdown</Text>
            {estimate.breakdown.map((item) => (
              <View key={item.key} style={styles.breakdownRow}>
                <View style={styles.breakdownHeader}>
                  <Text style={styles.breakdownLabel}>{item.label}</Text>
                  <Text style={styles.breakdownAmount}>
                    {formatInr(item.amount)} ({item.sharePercent}%)
                  </Text>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.max(2, item.sharePercent)}%`,
                        backgroundColor: BAR_COLORS[item.key],
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Honest Explanation Accordion */}
        <View style={styles.card}>
          <Pressable
            style={styles.accordionHeader}
            onPress={() => setWhyExpanded((prev) => !prev)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>How is this calculated?</Text>
              <Text style={styles.headingSubtitle}>Tap to view the formula & data policy</Text>
            </View>
            <MaterialCommunityIcons
              name={whyExpanded ? 'chevron-up' : 'chevron-down'}
              size={22}
              color={COLORS.text}
            />
          </Pressable>
          {whyExpanded && (
            <View style={styles.accordionBody}>
              <Text style={styles.formulaText}>
                Base Cost = Raw Materials + (Work Hours × Hourly Rate) + Packaging & Shipping.
              </Text>
              <Text style={styles.formulaText}>
                Suggested Price = Base Cost × (1 + Target Margin %), rounded to the nearest ₹10.
                The range spans{' '}
                <Text style={styles.bold}>-5% to +10%</Text> around your target margin.
              </Text>
              <Text style={styles.formulaText}>
                No ML/market model is enabled yet. An XGBoost model will only be evaluated after enough consented historical price and sales data exists.
              </Text>
            </View>
          )}
        </View>

        {/* Artisan-Controlled Final Price */}
        <View style={styles.stepperCard}>
          <Text style={styles.trustHeadline}>Estimate recommends. You decide.</Text>
          <View style={styles.stepperRow}>
            <Pressable
              accessibilityLabel="Decrease price by 50 rupees"
              style={styles.stepperBtn}
              onPress={() => adjustPrice(-50)}
            >
              <MaterialCommunityIcons name="minus" size={22} color={COLORS.text} />
            </Pressable>

            <View style={styles.priceEntryWrap}>
              <Text style={styles.currencyPrefix}>₹</Text>
              <TextInput
                accessibilityLabel="Your final selling price in rupees"
                style={styles.priceEntryInput}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={COLORS.textMuted}
                value={chosenPriceText}
                onChangeText={(val) => {
                  setChosenPriceText(val.replace(/\D/g, ''));
                  setErrorMessage('');
                }}
              />
            </View>

            <Pressable
              accessibilityLabel="Increase price by 50 rupees"
              style={styles.stepperBtn}
              onPress={() => adjustPrice(50)}
            >
              <MaterialCommunityIcons name="plus" size={22} color={COLORS.text} />
            </Pressable>
          </View>

          {isBelowBaseCost && (
            <Text style={styles.warningText}>
              Warning: {formatInr(chosenPrice)} is below your entered base cost of{' '}
              {formatInr(estimate.baseCost)}. You can still choose it if you want.
            </Text>
          )}
        </View>

        {(missingMediaOrDraft || !!errorMessage) && (
          <Text accessibilityRole="alert" style={styles.errorText}>
            {errorMessage || photosError || recordingError || draftError}
          </Text>
        )}

        <View style={styles.actionsSection}>
          <Pressable
            accessibilityRole="button"
            disabled={missingMediaOrDraft || isSaving}
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.pressed,
              (missingMediaOrDraft || isSaving) && styles.disabled,
            ]}
            onPress={() => void handleSaveDraft()}
          >
            {isSaving ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <MaterialCommunityIcons name="content-save-outline" size={22} color={COLORS.white} />
                <Text style={styles.primaryBtnText}>
                  {chosenPrice > 0
                    ? `Save Draft at ${formatInr(chosenPrice)}`
                    : 'Save Draft (price later)'}
                </Text>
              </>
            )}
          </Pressable>

          <Pressable style={styles.secondaryBtn} onPress={() => router.back()}>
            <Text style={styles.secondaryBtnText}>Back to Review</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 14,
  },
  introSection: { gap: 6 },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.secondarySoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 18,
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
  headingTitle: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  headingSubtitle: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  snapshotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  snapshotThumb: { width: 56, height: 56, borderRadius: 12, backgroundColor: COLORS.surfaceLow },
  thumbPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  snapshotMeta: { flex: 1, gap: 2 },
  snapshotTag: { fontSize: 11, fontWeight: '700', color: COLORS.secondary },
  snapshotTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  snapshotDetail: { fontSize: 11, color: COLORS.textSecondary },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  inputRow: { gap: 6 },
  twoCol: { flexDirection: 'row', gap: 10 },
  col: { flex: 1, gap: 6 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.inputBg,
  },
  recommendationCard: {
    backgroundColor: COLORS.surfaceLow,
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  recommendationBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.7,
  },
  priceRangeValue: { fontSize: 30, fontWeight: '800', color: COLORS.text },
  priceSub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  useSuggestedBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.secondarySoft,
  },
  useSuggestedText: { fontSize: 13, fontWeight: '700', color: COLORS.secondary },
  breakdownRow: { gap: 6 },
  breakdownHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  breakdownLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  breakdownAmount: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceHigh,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 4 },
  accordionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  accordionBody: {
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  formulaText: { fontSize: 13, lineHeight: 19, color: COLORS.textSecondary },
  bold: { fontWeight: '700', color: COLORS.text },
  stepperCard: {
    backgroundColor: COLORS.surfaceHigh,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  trustHeadline: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 320,
    backgroundColor: COLORS.surface,
    padding: 8,
    borderRadius: 28,
  },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceEntryWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  currencyPrefix: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  priceEntryInput: {
    minWidth: 72,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
    paddingVertical: 4,
  },
  warningText: {
    fontSize: 12,
    color: COLORS.tertiary,
    textAlign: 'center',
    lineHeight: 17,
  },
  errorText: {
    fontSize: 13,
    color: COLORS.error,
    backgroundColor: COLORS.errorSoft,
    borderRadius: 12,
    padding: 12,
    lineHeight: 19,
  },
  actionsSection: { gap: 10 },
  primaryBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  secondaryBtn: {
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
});

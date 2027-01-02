export type PricingInputs = {
  materialCost: number;
  laborHours: number;
  hourlyRate: number;
  packagingAndShipping: number;
  marginPercent: number;
};

export type PricingBreakdownItem = {
  key: 'materials' | 'labor' | 'packaging' | 'margin';
  label: string;
  amount: number;
  sharePercent: number;
};

export type PricingEstimate = {
  method: 'cost_based_baseline';
  materialCost: number;
  laborCost: number;
  packagingAndShipping: number;
  baseCost: number;
  marginAmount: number;
  suggestedPrice: number;
  rangeMin: number;
  rangeMax: number;
  marginPercent: number;
  breakdown: PricingBreakdownItem[];
  isValid: boolean;
};

export const DEFAULT_PRICING_INPUTS: PricingInputs = {
  materialCost: 0,
  laborHours: 0,
  hourlyRate: 100,
  packagingAndShipping: 0,
  marginPercent: 20,
};

function toSafeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function roundToNearestTen(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.max(10, Math.round(amount / 10) * 10);
}

export function parseNumericInput(text: string): number {
  const match = text.match(/\d+(?:\.\d+)?|\.\d+/);
  if (!match) return 0;
  return toSafeNonNegative(Number(match[0]));
}

export function formatInr(amount: number): string {
  const safe = Math.round(toSafeNonNegative(amount));
  return `₹${safe.toLocaleString('en-IN')}`;
}

/**
 * Transparent cost-based baseline pricing estimate.
 * Returns guidance only; never overrides the artisan's chosen price.
 * ML/XGBoost pricing is intentionally deferred until sufficient consented
 * sales data is collected and validated against this baseline.
 */
export function calculateCostBasedEstimate(inputs: PricingInputs): PricingEstimate {
  const materialCost = Math.round(toSafeNonNegative(inputs.materialCost));
  const laborHours = toSafeNonNegative(inputs.laborHours);
  const hourlyRate = toSafeNonNegative(inputs.hourlyRate);
  const packagingAndShipping = Math.round(toSafeNonNegative(inputs.packagingAndShipping));
  const marginPercent = Math.min(100, Math.max(0, toSafeNonNegative(inputs.marginPercent)));

  const laborCost = Math.round(laborHours * hourlyRate);
  const baseCost = materialCost + laborCost + packagingAndShipping;

  if (baseCost <= 0) {
    return {
      method: 'cost_based_baseline',
      materialCost: 0,
      laborCost: 0,
      packagingAndShipping: 0,
      baseCost: 0,
      marginAmount: 0,
      suggestedPrice: 0,
      rangeMin: 0,
      rangeMax: 0,
      marginPercent,
      breakdown: [
        { key: 'materials', label: 'Raw Materials', amount: 0, sharePercent: 0 },
        { key: 'labor', label: 'Artisan Labor', amount: 0, sharePercent: 0 },
        { key: 'packaging', label: 'Packaging & Shipping', amount: 0, sharePercent: 0 },
        { key: 'margin', label: 'Fair Margin', amount: 0, sharePercent: 0 },
      ],
      isValid: false,
    };
  }

  const suggestedPrice = roundToNearestTen(baseCost * (1 + marginPercent / 100));
  const marginAmount = Math.max(0, suggestedPrice - baseCost);
  const rangeMin = roundToNearestTen(baseCost * (1 + Math.max(0, marginPercent - 5) / 100));
  const rangeMax = roundToNearestTen(baseCost * (1 + (marginPercent + 10) / 100));
  const total = suggestedPrice > 0 ? suggestedPrice : baseCost;

  const pct = (value: number) => Math.min(100, Math.round((value / total) * 100));

  return {
    method: 'cost_based_baseline',
    materialCost,
    laborCost,
    packagingAndShipping,
    baseCost,
    marginAmount,
    suggestedPrice,
    rangeMin,
    rangeMax,
    marginPercent,
    breakdown: [
      { key: 'materials', label: 'Raw Materials', amount: materialCost, sharePercent: pct(materialCost) },
      { key: 'labor', label: 'Artisan Labor', amount: laborCost, sharePercent: pct(laborCost) },
      {
        key: 'packaging',
        label: 'Packaging & Shipping',
        amount: packagingAndShipping,
        sharePercent: pct(packagingAndShipping),
      },
      { key: 'margin', label: 'Fair Margin', amount: marginAmount, sharePercent: pct(marginAmount) },
    ],
    isValid: true,
  };
}

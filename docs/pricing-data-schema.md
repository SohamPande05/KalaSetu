# Fair Pricing — Baseline & Future ML Data Definitions

## Current Baseline (Active)

KalaSetu uses a **transparent cost-based baseline** implemented in [`src/lib/pricing.ts`](../src/lib/pricing.ts):

- `base_cost = material_cost + (labor_hours * hourly_rate) + packaging_and_shipping`
- `suggested_price = round_to_10(base_cost * (1 + margin_percent / 100))`
- `range_min = round_to_10(base_cost * (1 + max(0, margin_percent - 5) / 100))`
- `range_max = round_to_10(base_cost * (1 + (margin_percent + 10) / 100))`

The estimate is strictly **advisory** — the artisan always enters or adjusts the final price and can save a price below or above the range.

## Future ML / XGBoost Gate (Not Enabled)

Per `plan.md` Step 7, an XGBoost pricing model must **not** be enabled until:

1. Enough representative historical price and completed-sale rows are collected **with explicit artisan consent**.
2. Features are defined cleanly without PII or protected attributes:
   - `category_id` (craft category)
   - `region_id` (state/district cluster)
   - `material_cost`, `labor_hours`, `packaging_and_shipping`
   - `materials_count` (derived from product materials array)
   - `artisan_experience_years` (numeric)
   - `dimensions_bucket` / `weight_grams` (when collected)
   - `listing_month` (seasonality)
   - **Target:** `final_sale_price` (verified sold price, not just asking price)
3. Model evaluation compares MAE/MAPE against the cost-based baseline on a held-out split, exposes prediction uncertainty (interval), and falls back safely to the cost-based baseline when confidence is low or inputs are incomplete.

/**
 * KalaSetu — Indian States & Regions Constant
 * Extracted from artisan-registration.tsx
 * Single source of truth for geographic data used across the app
 */

export interface StateOption {
  value: string;
  label: string;
  districts?: string[];
}

export const INDIAN_STATES: StateOption[] = [
  { value: 'maharashtra', label: 'Maharashtra', districts: ['Kolhapur', 'Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Aurangabad', 'Solapur', 'Satara'] },
  { value: 'rajasthan', label: 'Rajasthan', districts: ['Jaipur', 'Jodhpur', 'Udaipur', 'Jaisalmer', 'Bikaner', 'Barmer'] },
  { value: 'gujarat', label: 'Gujarat', districts: ['Ahmedabad', 'Kutch', 'Surat', 'Vadodara', 'Bhuj', 'Rajkot'] },
  { value: 'uttar_pradesh', label: 'Uttar Pradesh', districts: ['Varanasi', 'Lucknow', 'Agra', 'Moradabad', 'Firozabad', 'Bhadohi'] },
  { value: 'madhya_pradesh', label: 'Madhya Pradesh', districts: ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain'] },
  { value: 'west_bengal', label: 'West Bengal', districts: ['Kolkata', 'Bankura', 'Murshidabad', 'Nadia', 'Birbhum'] },
  { value: 'tamil_nadu', label: 'Tamil Nadu', districts: ['Chennai', 'Madurai', 'Kanchipuram', 'Thanjavur', 'Coimbatore'] },
  { value: 'karnataka', label: 'Karnataka', districts: ['Bengaluru', 'Mysuru', 'Dharwad', 'Udupi', 'Bidar'] },
  { value: 'kerala', label: 'Kerala', districts: ['Thiruvananthapuram', 'Kochi', 'Thrissur', 'Kozhikode', 'Palakkad'] },
  { value: 'odisha', label: 'Odisha', districts: ['Bhubaneswar', 'Cuttack', 'Puri', 'Sambalpur', 'Raghurajpur'] },
  { value: 'assam', label: 'Assam', districts: ['Guwahati', 'Jorhat', 'Sualkuchi', 'Tezpur'] },
  { value: 'andhra_pradesh', label: 'Andhra Pradesh', districts: ['Visakhapatnam', 'Vijayawada', 'Tirupati', 'Machilipatnam'] },
  { value: 'telangana', label: 'Telangana', districts: ['Hyderabad', 'Warangal', 'Nirmal', 'Karimnagar'] },
  { value: 'jammu_kashmir', label: 'Jammu & Kashmir', districts: ['Srinagar', 'Jammu', 'Anantnag', 'Budgam'] },
  { value: 'himachal_pradesh', label: 'Himachal Pradesh', districts: ['Shimla', 'Kullu', 'Kangra', 'Chamba'] },
  { value: 'punjab', label: 'Punjab', districts: ['Amritsar', 'Ludhiana', 'Patiala', 'Phagwara'] },
  { value: 'manipur', label: 'Manipur', districts: ['Imphal', 'Churachandpur', 'Thoubal'] },
  { value: 'nagaland', label: 'Nagaland', districts: ['Kohima', 'Dimapur', 'Mon'] },
  { value: 'other', label: 'Other State / UT' },
];

/** Get state label from value */
export function getStateLabel(value: string): string {
  return INDIAN_STATES.find(s => s.value === value)?.label ?? value;
}

/** Get districts for a state value */
export function getDistricts(stateValue: string): string[] {
  return INDIAN_STATES.find(s => s.value === stateValue)?.districts ?? [];
}

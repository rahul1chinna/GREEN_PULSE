import type { CarbonBreakdown, CarbonInputs, EmissionFactorItem } from '../types';

/**
 * Authoritative reference emission factors with explicit region, reporting year,
 * source citation, methodology, and double-counting notes.
 *
 * Units: kg CO2e per listed activity unit.
 */
export const AUTHORITATIVE_EMISSION_FACTORS: EmissionFactorItem[] = [
  // ELECTRICITY (India CEA v20.0 & global benchmarks)
  {
    id: 'elec-india-cea-v20',
    category: 'Electricity',
    activity: 'India National Grid Electricity (Weighted Avg, RE Adjusted)',
    unit: 'kWh',
    emissionFactor: 0.727,
    geographicalRegion: 'India (All-India Grid)',
    source: 'Central Electricity Authority (CEA) CO2 Baseline Database v20.0',
    reportingYear: 2024,
    scope: 'Scope 2',
    methodology: 'Generation-weighted average intensity including renewable generation (FY 2023-24 data).',
    limitations: 'Does not capture hourly marginal grid mix or state-level captive solar self-consumption.',
    doubleCountingNote: 'Exclude electricity billed for home EV charging here if you separately enter EV kWh under Transportation.',
  },
  {
    id: 'elec-india-combined-margin',
    category: 'Electricity',
    activity: 'India Grid Combined Margin (Non-Solar/Wind Baseline)',
    unit: 'kWh',
    emissionFactor: 0.758,
    geographicalRegion: 'India (All-India Grid)',
    source: 'Central Electricity Authority (CEA) CO2 Baseline Database v20.0',
    reportingYear: 2024,
    scope: 'Scope 2',
    methodology: 'Weighted average of operating margin and build margin for non-solar/wind project baselines.',
    limitations: 'Intended for energy-efficiency project accounting rather than routine residential bills.',
    doubleCountingNote: 'Use only one grid electricity factor per kWh consumed.',
  },
  {
    id: 'elec-india-rooftop-solar',
    category: 'Electricity',
    activity: 'Onsite Rooftop Solar PV (Operational Generation)',
    unit: 'kWh',
    emissionFactor: 0.0,
    geographicalRegion: 'India / Global',
    source: 'GHG Protocol Scope 2 Guidance (Location/Market-based Operational)',
    reportingYear: 2024,
    scope: 'Scope 2',
    methodology: 'Direct operational combustion emissions are zero for solar PV electricity consumed onsite.',
    limitations: 'Excludes upstream embodied lifecycle emissions from panel manufacturing (~0.04–0.05 kg CO2e/kWh).',
    doubleCountingNote: 'Apply only to metered self-consumed solar kWh, not net grid imports.',
  },
  {
    id: 'elec-uk-desnz',
    category: 'Electricity',
    activity: 'UK National Grid Electricity (Comparison Benchmark)',
    unit: 'kWh',
    emissionFactor: 0.207,
    geographicalRegion: 'United Kingdom',
    source: 'UK DESNZ / DEFRA GHG Conversion Factors',
    reportingYear: 2024,
    scope: 'Scope 2',
    methodology: 'Tank-to-grid operational emissions per kWh delivered.',
    limitations: 'Reflects UK wind/gas mix; use only as a comparison benchmark outside the UK.',
    doubleCountingNote: 'Do not apply to Indian utility bills.',
  },

  // PETROL
  {
    id: 'petrol-india-direct',
    category: 'Petrol',
    activity: 'Motor Gasoline / Petrol (Direct Combustion)',
    unit: 'litre',
    emissionFactor: 2.2428,
    geographicalRegion: 'India',
    source: 'India GHG Program / IPCC 2006 Tier-1 Default (adjusted reference)',
    reportingYear: 2024,
    scope: 'Scope 1',
    methodology: 'Direct tailpipe combustion CO2 based on net calorific value and fuel density.',
    limitations: 'Actual emissions vary slightly with E10/E20 ethanol blending mandates across Indian states.',
    doubleCountingNote: 'If you track petrol in litres, do NOT also add distance-based petrol car/two-wheeler km for the same trips.',
  },
  {
    id: 'petrol-desnz-wtw',
    category: 'Petrol',
    activity: 'Petrol (E10 Average Blend, Tank-to-Wheel + WTT)',
    unit: 'litre',
    emissionFactor: 2.71,
    geographicalRegion: 'Global / UK DESNZ',
    source: 'UK DESNZ 2024 Conversion Factors (Scope 1 + WTT)',
    reportingYear: 2024,
    scope: 'Scope 1',
    methodology: 'Includes direct tailpipe emissions plus upstream extraction, refining, and transport.',
    limitations: 'Higher than direct-only factors because it captures well-to-tank supply chain emissions.',
    doubleCountingNote: 'Choose either direct combustion OR WTW per litre, never both.',
  },

  // DIESEL
  {
    id: 'diesel-india-direct',
    category: 'Diesel',
    activity: 'Automotive Diesel (Direct Combustion)',
    unit: 'litre',
    emissionFactor: 2.68,
    geographicalRegion: 'India / Global',
    source: 'IPCC 2006 Guidelines / India GHG Program Reference',
    reportingYear: 2024,
    scope: 'Scope 1',
    methodology: 'Direct combustion factor derived from 74.1 kg CO2/GJ net calorific intensity.',
    limitations: 'Does not include upstream refining or biodiesel blending variance.',
    doubleCountingNote: 'If entering diesel fuel litres, set diesel vehicle distance to 0 km to avoid double-counting.',
  },

  // CNG
  {
    id: 'cng-india-direct',
    category: 'CNG',
    activity: 'Compressed Natural Gas (CNG, Direct Combustion)',
    unit: 'kg',
    emissionFactor: 2.75,
    geographicalRegion: 'India',
    source: 'IPCC Natural Gas Default (56.1 kg CO2/GJ, mass basis)',
    reportingYear: 2024,
    scope: 'Scope 1',
    methodology: 'Direct combustion emissions calculated per kg of compressed natural gas dispensed.',
    limitations: 'Excludes fugitive methane leakage from compression stations and pipelines.',
    doubleCountingNote: 'Track either kg CNG consumed OR distance travelled by CNG vehicle.',
  },

  // PUBLIC TRANSPORTATION
  {
    id: 'transit-two-wheeler-km',
    category: 'Public Transportation',
    activity: 'Petrol Two-Wheeler / Scooter (Distance Basis)',
    unit: 'passenger-km',
    emissionFactor: 0.036,
    geographicalRegion: 'India',
    source: 'India GHG Program Road Transport Emission Factors',
    reportingYear: 2023,
    scope: 'Scope 1',
    methodology: 'Average emission factor for Indian 100–150cc petrol two-wheelers at typical occupancy.',
    limitations: 'Varies with engine displacement, traffic congestion, and maintenance.',
    doubleCountingNote: 'Use only for trips where petrol litres were NOT already entered above.',
  },
  {
    id: 'transit-car-km',
    category: 'Public Transportation',
    activity: 'Passenger Car — Average Petrol/Diesel (Distance Basis)',
    unit: 'vehicle-km',
    emissionFactor: 0.145,
    geographicalRegion: 'India',
    source: 'India GHG Program / DESNZ Medium Car Reference',
    reportingYear: 2024,
    scope: 'Scope 1',
    methodology: 'Blended operational distance factor for typical mid-size urban sedans/hatchbacks.',
    limitations: 'SUVs and heavy traffic stop-start cycles can exceed 0.19 kg CO2e/km.',
    doubleCountingNote: 'Do not combine with litres of fuel already logged for the same vehicle.',
  },
  {
    id: 'transit-city-bus',
    category: 'Public Transportation',
    activity: 'City / Intercity Public Bus (Diesel/CNG Avg)',
    unit: 'passenger-km',
    emissionFactor: 0.052,
    geographicalRegion: 'India',
    source: 'India GHG Program Passenger Transport Benchmarks',
    reportingYear: 2023,
    scope: 'Scope 3',
    methodology: 'Per-passenger allocation across typical urban/intercity Indian bus occupancy.',
    limitations: 'Actual factor falls with higher occupancy or electric bus fleets.',
    doubleCountingNote: 'Shared transit only; do not enter personal vehicle fuel for bus rides.',
  },
  {
    id: 'transit-metro-rail',
    category: 'Public Transportation',
    activity: 'Electric Metro & Suburban Rail',
    unit: 'passenger-km',
    emissionFactor: 0.028,
    geographicalRegion: 'India',
    source: 'Indian Metro Rail Sustainability Disclosures / CEA Grid Reference',
    reportingYear: 2024,
    scope: 'Scope 3',
    methodology: 'Traction electricity per passenger-km adjusted for grid intensity and ridership.',
    limitations: 'Cities with higher solar traction contracts (e.g. Delhi Metro) have lower real factors.',
    doubleCountingNote: 'Covers traction electricity only; excludes last-mile auto/cab legs.',
  },
  {
    id: 'transit-ev-kwh',
    category: 'Public Transportation',
    activity: 'Electric Vehicle Charging (India Grid Power)',
    unit: 'kWh',
    emissionFactor: 0.727,
    geographicalRegion: 'India',
    source: 'CEA CO2 Baseline Database v20.0',
    reportingYear: 2024,
    scope: 'Scope 2',
    methodology: 'Grid electricity used to charge EV battery packs outside primary household meter.',
    limitations: 'Zero if charged using dedicated rooftop solar PV.',
    doubleCountingNote: 'If EV home charging is already on your household electricity bill, set this to 0.',
  },

  // AIR TRAVEL
  {
    id: 'air-domestic-short',
    category: 'Air Travel',
    activity: 'Domestic / Short-Haul Flight (Economy, incl. RF uplift)',
    unit: 'passenger-km',
    emissionFactor: 0.171,
    geographicalRegion: 'Global / India Routes',
    source: 'UK DESNZ 2024 Air Travel Factors (Economy, with RF)',
    reportingYear: 2024,
    scope: 'Scope 3',
    methodology: 'Includes great-circle routing uplift and high-altitude radiative forcing (RF) multiplier.',
    limitations: 'Higher fuel burn per km on shorter legs due to takeoff/landing share.',
    doubleCountingNote: 'Count each passenger leg once (one-way km × 2 for return trips).',
  },
  {
    id: 'air-intl-long',
    category: 'Air Travel',
    activity: 'International / Long-Haul Flight (Economy, incl. RF uplift)',
    unit: 'passenger-km',
    emissionFactor: 0.148,
    geographicalRegion: 'Global',
    source: 'UK DESNZ 2024 Air Travel Factors (Long-haul Economy, with RF)',
    reportingYear: 2024,
    scope: 'Scope 3',
    methodology: 'Distance-based economy class estimate including radiative forcing factor.',
    limitations: 'Business/First class seats carry 2.9×–4× higher allocated footprint per passenger.',
    doubleCountingNote: 'Use actual flight distance rather than airport transfer travel.',
  },

  // FOOD
  {
    id: 'food-veg-meal',
    category: 'Food',
    activity: 'Plant-Forward / Vegetarian Meal (India Average)',
    unit: 'meal',
    emissionFactor: 0.65,
    geographicalRegion: 'India',
    source: 'Poore & Nemecek (2018) / Our World in Data Adapted Meal Estimates',
    reportingYear: 2023,
    scope: 'Scope 3',
    methodology: 'Lifecycle cradle-to-plate estimate for grains, pulses, seasonal vegetables, and cooking oil.',
    limitations: 'Dairy-heavy paneer/ghee meals sit toward the higher end (~1.1 kg CO2e/meal).',
    doubleCountingNote: 'If entering milk/dairy litres separately, avoid double-counting heavy dairy dishes.',
  },
  {
    id: 'food-nonveg-meal',
    category: 'Food',
    activity: 'Non-Vegetarian Meal (Poultry/Fish/Mixed Meat Avg)',
    unit: 'meal',
    emissionFactor: 2.35,
    geographicalRegion: 'India / Global',
    source: 'Poore & Nemecek (2018) / FAO Livestock Benchmarks',
    reportingYear: 2023,
    scope: 'Scope 3',
    methodology: 'Weighted average across poultry, eggs, fish, and occasional mutton/red meat portions.',
    limitations: 'Ruminant meat (mutton/beef) carries substantially higher emissions per kg than poultry.',
    doubleCountingNote: 'Count distinct meals once; do not duplicate snacks included in diet totals.',
  },
  {
    id: 'food-dairy-litre',
    category: 'Food',
    activity: 'Cow/Buffalo Milk & Fluid Dairy',
    unit: 'litre',
    emissionFactor: 1.9,
    geographicalRegion: 'India / South Asia',
    source: 'FAO Dairy GHG Intensity / Poore & Nemecek Reference',
    reportingYear: 2023,
    scope: 'Scope 3',
    methodology: 'Lifecycle farm-gate to retail emissions dominated by enteric methane and feed.',
    limitations: 'Varies by herd productivity and local dairy supply chain refrigeration.',
    doubleCountingNote: 'Covers household milk/curd purchased directly.',
  },
  {
    id: 'food-waste-kg',
    category: 'Food',
    activity: 'Avoidable Food Waste (Landfill Decomposition)',
    unit: 'kg',
    emissionFactor: 2.5,
    geographicalRegion: 'Global / India Municipal Reference',
    source: 'FAO Food Wastage Footprint / IPCC Waste Guidelines',
    reportingYear: 2023,
    scope: 'Scope 3',
    methodology: 'Combines embedded food production loss and methane potential in unmanaged landfills.',
    limitations: 'Composted food scraps avoid most methane release compared to open dumps.',
    doubleCountingNote: 'If composting organic waste separately under Waste, keep food waste focused on discarded edible food.',
  },

  // WATER
  {
    id: 'water-supply-treatment',
    category: 'Water',
    activity: 'Municipal Water Supply & Wastewater Treatment',
    unit: '1000 litres (m³)',
    emissionFactor: 0.42,
    geographicalRegion: 'Global / DESNZ Municipal Benchmark',
    source: 'UK DESNZ 2024 Water Supply & Treatment (Combined Reference)',
    reportingYear: 2024,
    scope: 'Scope 3',
    methodology: 'Combined energy intensity for pumping, potable treatment (~0.18 kg/m³), and sewage treatment (~0.24 kg/m³).',
    limitations: 'Cities pumping water from long distances or deep borewells may exceed 0.6–0.9 kg CO2e/m³.',
    doubleCountingNote: 'Does not include home geyser/water-heating electricity (already captured under Electricity).',
  },

  // WASTE
  {
    id: 'waste-general-landfill',
    category: 'Waste',
    activity: 'General Municipal Solid Waste (Landfill/Dump)',
    unit: 'kg',
    emissionFactor: 0.58,
    geographicalRegion: 'India / Global Mixed MSW',
    source: 'UK DESNZ 2024 / IPCC First-Order Decay Reference',
    reportingYear: 2024,
    scope: 'Scope 3',
    methodology: 'Mixed unsegregated household waste methane generation factor.',
    limitations: 'Open dumping emits differently depending on moisture and landfill gas capture.',
    doubleCountingNote: 'Enter only unsegregated waste going to landfill here.',
  },
  {
    id: 'waste-recycled',
    category: 'Waste',
    activity: 'Segregated Dry Recycled Waste (Sorting & Processing)',
    unit: 'kg',
    emissionFactor: 0.021,
    geographicalRegion: 'Global / DESNZ',
    source: 'UK DESNZ 2024 Closed-Loop Recycling Processing Factor',
    reportingYear: 2024,
    scope: 'Scope 3',
    methodology: 'Direct sorting and baling transport emission (excludes avoided virgin material credit).',
    limitations: 'Conservative accounting: does not subtract hypothetical avoided upstream manufacturing credits.',
    doubleCountingNote: 'Exclude recycled items from General Waste weight.',
  },
  {
    id: 'waste-organic-compost',
    category: 'Waste',
    activity: 'Organic Wet Waste (Composted Aerobically)',
    unit: 'kg',
    emissionFactor: 0.01,
    geographicalRegion: 'Global / DESNZ',
    source: 'UK DESNZ 2024 Composting Treatment Factor',
    reportingYear: 2024,
    scope: 'Scope 3',
    methodology: 'Aerobic decomposition avoids most anaerobic landfill methane release.',
    limitations: 'Requires proper aeration to prevent anaerobic pockets.',
    doubleCountingNote: 'Enter only composted garden/kitchen wet waste.',
  },
  {
    id: 'waste-plastic',
    category: 'Waste',
    activity: 'Single-Use Plastic Waste (Disposal & Embodied Baseline)',
    unit: 'kg',
    emissionFactor: 1.85,
    geographicalRegion: 'Global',
    source: 'OECD / DESNZ Plastic Packaging Reference',
    reportingYear: 2023,
    scope: 'Scope 3',
    methodology: 'Conservative estimate reflecting polymer disposal and average unrecycled plastic stream.',
    limitations: 'Varies sharply across PET, HDPE, LDPE, and multi-layer packaging.',
    doubleCountingNote: 'Do not double-count plastic already weighed under General Waste.',
  },

  // OTHER ACTIVITIES
  {
    id: 'other-lpg-cylinder',
    category: 'Other Activities',
    activity: 'Domestic LPG Cooking Gas',
    unit: 'kg',
    emissionFactor: 2.98,
    geographicalRegion: 'India',
    source: 'IPCC 2006 LPG Default / India GHG Program',
    reportingYear: 2024,
    scope: 'Scope 1',
    methodology: 'Direct combustion emission factor per kg of LPG (one 14.2 kg Indian cylinder ≈ 42.3 kg CO2).',
    limitations: 'Excludes upstream bottling and delivery transport.',
    doubleCountingNote: 'Track separately if your kitchen uses piped natural gas or induction.',
  },
  {
    id: 'other-png-scm',
    category: 'Other Activities',
    activity: 'Piped Natural Gas (PNG, Domestic Cooking)',
    unit: 'SCM',
    emissionFactor: 2.02,
    geographicalRegion: 'India',
    source: 'IPCC Natural Gas Default (Standard Cubic Meter basis)',
    reportingYear: 2024,
    scope: 'Scope 1',
    methodology: 'Direct combustion factor per standard cubic meter of piped natural gas.',
    limitations: 'Slight calorific differences exist between city gas distribution networks.',
    doubleCountingNote: 'Do not confuse SCM with kg of CNG.',
  },
];

export const EMISSION_CONSTANTS = {
  electricityIndia: 0.727,
  petrolLitre: 2.2428,
  dieselLitre: 2.68,
  cngKg: 2.75,
  twoWheelerKm: 0.036,
  carKm: 0.145,
  busKm: 0.052,
  metroTrainKm: 0.028,
  airShortKm: 0.171,
  airLongKm: 0.148,
  evKwh: 0.727,
  vegMeal: 0.65,
  nonVegMeal: 2.35,
  dairyLitre: 1.9,
  foodWasteKg: 2.5,
  waterPerLitre: 0.00042, // 0.42 kg CO2e per 1000 litres (m³)
  generalWasteKg: 0.58,
  recycledWasteKg: 0.021,
  organicWasteKg: 0.01,
  plasticWasteKg: 1.85,
  segregationDiscount: 0.85, // 15% reduction in unsegregated methane factor when segregated
};

export const DEFAULT_CARBON_INPUTS: CarbonInputs = {
  reportingPeriod: new Date().toISOString().slice(0, 7),
  electricityKwh: 220,
  electricityBillInr: 1800,
  gridFactor: 0.727,
  petrolLitres: 20,
  dieselLitres: 0,
  cngKg: 0,
  twoWheelerKm: 0,
  carKm: 0,
  busKm: 120,
  metroTrainKm: 180,
  airShortKm: 0,
  airLongKm: 0,
  evKwh: 0,
  vegMeals: 65,
  nonVegMeals: 15,
  dairyLitres: 18,
  foodWasteKg: 3,
  dietType: 'mixed',
  waterLitres: 12000,
  generalWasteKg: 18,
  recycledWasteKg: 10,
  organicWasteKg: 14,
  plasticWasteKg: 3,
  segregatesWaste: true,
  notes: '',
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateCarbonBreakdown(inputs: CarbonInputs): CarbonBreakdown {
  const safe = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);

  const electricityKg = safe(inputs.electricityKwh) * safe(inputs.gridFactor || EMISSION_CONSTANTS.electricityIndia);

  const transportKg =
    safe(inputs.petrolLitres) * EMISSION_CONSTANTS.petrolLitre +
    safe(inputs.dieselLitres) * EMISSION_CONSTANTS.dieselLitre +
    safe(inputs.cngKg) * EMISSION_CONSTANTS.cngKg +
    safe(inputs.twoWheelerKm) * EMISSION_CONSTANTS.twoWheelerKm +
    safe(inputs.carKm) * EMISSION_CONSTANTS.carKm +
    safe(inputs.busKm) * EMISSION_CONSTANTS.busKm +
    safe(inputs.metroTrainKm) * EMISSION_CONSTANTS.metroTrainKm +
    safe(inputs.airShortKm) * EMISSION_CONSTANTS.airShortKm +
    safe(inputs.airLongKm) * EMISSION_CONSTANTS.airLongKm +
    safe(inputs.evKwh) * EMISSION_CONSTANTS.evKwh;

  // Diet multiplier reflects baseline cooking/sourcing variation without double-counting meals
  const dietMultiplier =
    inputs.dietType === 'vegan'
      ? 0.85
      : inputs.dietType === 'vegetarian'
      ? 0.95
      : inputs.dietType === 'eggetarian'
      ? 1.0
      : inputs.dietType === 'mixed'
      ? 1.05
      : 1.2;

  const foodKg =
    (safe(inputs.vegMeals) * EMISSION_CONSTANTS.vegMeal +
      safe(inputs.nonVegMeals) * EMISSION_CONSTANTS.nonVegMeal) *
      dietMultiplier +
    safe(inputs.dairyLitres) * EMISSION_CONSTANTS.dairyLitre +
    safe(inputs.foodWasteKg) * EMISSION_CONSTANTS.foodWasteKg;

  const waterKg = safe(inputs.waterLitres) * EMISSION_CONSTANTS.waterPerLitre;

  const landfillMultiplier = inputs.segregatesWaste ? EMISSION_CONSTANTS.segregationDiscount : 1.0;
  const wasteKg =
    safe(inputs.generalWasteKg) * EMISSION_CONSTANTS.generalWasteKg * landfillMultiplier +
    safe(inputs.recycledWasteKg) * EMISSION_CONSTANTS.recycledWasteKg +
    safe(inputs.organicWasteKg) * EMISSION_CONSTANTS.organicWasteKg +
    safe(inputs.plasticWasteKg) * EMISSION_CONSTANTS.plasticWasteKg;

  const totalKg = electricityKg + transportKg + foodKg + waterKg + wasteKg;
  const annualEstKg = totalKg * 12;

  return {
    electricityKg: round2(electricityKg),
    transportKg: round2(transportKg),
    foodKg: round2(foodKg),
    waterKg: round2(waterKg),
    wasteKg: round2(wasteKg),
    totalKg: round2(totalKg),
    annualEstKg: round2(annualEstKg),
  };
}

export function getReductionSuggestions(breakdown: CarbonBreakdown, inputs: CarbonInputs): string[] {
  const suggestions: string[] = [];
  if (breakdown.totalKg <= 0) {
    return ['Add your monthly electricity, travel, food, water, and waste figures to receive tailored reduction ideas.'];
  }

  const shares = [
    { key: 'electricity', val: breakdown.electricityKg },
    { key: 'transport', val: breakdown.transportKg },
    { key: 'food', val: breakdown.foodKg },
    { key: 'waste', val: breakdown.wasteKg },
    { key: 'water', val: breakdown.waterKg },
  ].sort((a, b) => b.val - a.val);

  const top = shares[0]?.key;

  if (top === 'electricity' || inputs.electricityKwh > 250) {
    suggestions.push('Shift cooling to 25°C+ and replace remaining incandescent/CFL bulbs with BEE 5-star LED lighting to trim grid demand.');
    suggestions.push('If feasible, explore a rooftop solar net-metering assessment to displace CEA grid electricity (0.727 kg CO₂/kWh).');
  }
  if (top === 'transport' || inputs.petrolLitres > 20 || inputs.airShortKm > 0) {
    suggestions.push('Replace short solo petrol trips with metro, bus, or carpooling whenever corridors exist — metro rail averages ~0.028 kg CO₂e/pkm.');
    if (inputs.airShortKm > 0 || inputs.airLongKm > 0) {
      suggestions.push('Batch business or intercity trips and consider rail for routes under 700 km to cut high-altitude radiative forcing emissions.');
    }
  }
  if (top === 'food' || inputs.nonVegMeals > 15 || inputs.foodWasteKg > 4) {
    suggestions.push('Swap 4–6 non-vegetarian meals per month for dal, millet, or legume-based dishes to lower meal-related footprint substantially.');
    if (inputs.foodWasteKg > 3) {
      suggestions.push('Plan weekly groceries and store leftovers properly — avoiding food waste cuts both embedded food and landfill methane emissions.');
    }
  }
  if (!inputs.segregatesWaste || inputs.plasticWasteKg > 2.5) {
    suggestions.push('Separate wet organic kitchen waste for home composting and keep dry recyclables clean to avoid landfill methane emissions.');
  }
  if (inputs.waterLitres > 15000) {
    suggestions.push('Install low-flow aerators on taps and fix slow leaks to lower municipal pumping and wastewater treatment demand.');
  }

  return suggestions.slice(0, 4);
}

/** Format kg CO2e concisely in kg or tonnes */
export function formatKg(val: number): string {
  return `${val.toLocaleString('en-IN', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kg`;
}

export function formatTonnes(valKg: number): string {
  return `${(valKg / 1000).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })} t`;
}

export type PageId =
  | 'home'
  | 'learn'
  | 'calculator'
  | 'emission-factors'
  | 'eco-tips'
  | 'progress'
  | 'tree-log'
  | 'reports'
  | 'dashboard'
  | 'profile'
  | 'auth';

export type DietType = 'vegan' | 'vegetarian' | 'eggetarian' | 'mixed' | 'high-meat';

export type TreeClassification = 'native' | 'non-native';
export type TreeSurvivalStatus = 'healthy' | 'monitoring' | 'needs-care' | 'lost';

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  location: string;
  organization: string;
  householdSize: number;
  sustainabilityTargetPct: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CarbonInputs {
  reportingPeriod: string; // YYYY-MM
  // Electricity
  electricityKwh: number;
  electricityBillInr: number;
  gridFactor: number;
  // Transportation
  petrolLitres: number;
  dieselLitres: number;
  cngKg: number;
  twoWheelerKm: number;
  carKm: number;
  busKm: number;
  metroTrainKm: number;
  airShortKm: number;
  airLongKm: number;
  evKwh: number;
  // Food
  vegMeals: number;
  nonVegMeals: number;
  dairyLitres: number;
  foodWasteKg: number;
  dietType: DietType;
  // Water
  waterLitres: number;
  // Waste
  generalWasteKg: number;
  recycledWasteKg: number;
  organicWasteKg: number;
  plasticWasteKg: number;
  segregatesWaste: boolean;
  notes: string;
}

export interface CarbonBreakdown {
  electricityKg: number;
  transportKg: number;
  foodKg: number;
  waterKg: number;
  wasteKg: number;
  totalKg: number;
  annualEstKg: number;
}

export interface CarbonRecord extends CarbonInputs, CarbonBreakdown {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export type EmissionCategory =
  | 'Electricity'
  | 'Petrol'
  | 'Diesel'
  | 'CNG'
  | 'Public Transportation'
  | 'Air Travel'
  | 'Food'
  | 'Water'
  | 'Waste'
  | 'Other Activities';

export interface EmissionFactorItem {
  id: string;
  category: EmissionCategory;
  activity: string;
  unit: string;
  emissionFactor: number; // kg CO2e per unit
  geographicalRegion: string;
  source: string;
  reportingYear: number;
  scope: 'Scope 1' | 'Scope 2' | 'Scope 3';
  methodology: string;
  limitations: string;
  doubleCountingNote: string;
  isCustom?: boolean;
}

export interface CustomEmissionFactor extends EmissionFactorItem {
  userId: string;
  createdAt: string;
}

export type EcoTipCategory =
  | 'Electricity Conservation'
  | 'Water Conservation'
  | 'Sustainable Transportation'
  | 'Plastic Reduction'
  | 'Waste Management'
  | 'Sustainable Food Choices'
  | 'Tree Plantation'
  | 'Renewable Energy';

export interface EcoTip {
  id: string;
  title: string;
  description: string;
  benefit: string;
  estimatedImpact: string;
  impactBasis: string;
  difficulty: 'Easy' | 'Moderate' | 'High Impact';
  category: EcoTipCategory;
  challengeType: 'tip' | 'daily' | 'weekly';
  points: number;
  triggerCategory?: 'electricity' | 'transport' | 'food' | 'water' | 'waste';
}

export interface EcoActivity {
  id: string;
  userId: string;
  tipId: string;
  activityName: string;
  category: EcoTipCategory;
  challengeType: 'tip' | 'daily' | 'weekly';
  points: number;
  completedDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface UserGoal {
  id: string;
  userId: string;
  goalName: string;
  category: string;
  targetValue: number;
  currentProgress: number;
  unit: string;
  deadline: string; // YYYY-MM-DD
  status: 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface TreeLog {
  id: string;
  userId: string;
  species: string;
  count: number;
  plantationDate: string; // YYYY-MM-DD
  location: string;
  classification: TreeClassification;
  organization: string;
  survivalStatus: TreeSurvivalStatus;
  growthNotes: string;
  photoUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface LearnArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  keyTakeaways: string[];
  body: string[];
  sourceNote: string;
  imageUrl?: string;
}

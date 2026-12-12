export enum PhysicalSymptom {
  SEHAT = 'Sehat Bugar',
  MAAG = 'Maag / Perih Lambung',
  MASUK_ANGIN = 'Masuk Angin & Meriang',
  PUSING = 'Pusing & Lelah Belajar',
  DIARE = 'Diare / Perut Melilit'
}

export interface UserProfile {
  name: string;
  campusOrArea: string; // e.g. "Kukusan Teknik UI, Depok" or "Pogung Baru UGM, Sleman"
  dailyBudgetLimit: number; // in IDR, e.g. 40000
  hasGastritis: boolean; // Riwayat maag / gerd
  allergies: string[]; // e.g. Seafood, Telur, Kacang
  cookingFacility: 'rice_cooker_only' | 'ada_kompor' | 'beli_luar';
}

export interface MealLogItem {
  id: string;
  timestamp: string;
  mealName: string;
  cost: number;
  calories: number;
  proteinGrams: number;
  fiberRating: 'Rendah' | 'Cukup' | 'Tinggi';
  healthImpactNote?: string;
  imageUrl?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  imageUrl?: string;
  mealAnalysis?: {
    dishName: string;
    estimatedCost: number;
    calories: number;
    proteinGrams: number;
    fiberEvaluation: string;
    gastroCaution?: string;
    budgetSafeAlternative: string;
    budgetCostAlternative: number;
  };
}

export interface EmergencyGuide {
  symptom: PhysicalSymptom;
  priorityAction: string[];
  otcMeds: {
    name: string;
    estPrice: string;
    usageNote: string;
    caution: string;
  }[];
  comfortFoodBudget: {
    foodName: string;
    price: string;
    whyGood: string;
  }[];
  redFlags: string[];
}

export type RiskTolerance = "conservative" | "moderate" | "aggressive";
export type MaritalStatus = "single" | "married" | "divorced" | "widowed";

export interface PersonalProfile {
  name: string;
  age: number;
  maritalStatus: MaritalStatus;
  dependents: number;
  country: string;
  currency: string;
  occupation: string;
  retirementAge: number;
  riskTolerance: RiskTolerance;
}

export interface Income {
  salary: number;
  rental: number;
  other: number;
  growthPct: number;
}

export interface Expenses {
  housing: number;
  utilities: number;
  insurancePremiums: number;
  food: number;
  transport: number;
  entertainment: number;
  discretionary: number;
}

export interface Assets {
  cash: number;
  realEstate: number;
  vehicles: number;
  business: number;
  valuables: number;
}

export type InvestmentKey =
  | "stocks"
  | "mutualFunds"
  | "bonds"
  | "retirement"
  | "crypto"
  | "commodities";

export interface InvestmentEntry {
  value: number;
  monthly: number;
}

export type Investments = Record<InvestmentKey, InvestmentEntry>;

export type LiabilityKey = "mortgage" | "carLoan" | "personalLoan" | "creditCard" | "other";
export interface LiabilityEntry {
  balance: number;
  rate: number;
  monthly: number;
}
export type Liabilities = Record<LiabilityKey, LiabilityEntry>;

export interface InsurancePolicy {
  has: boolean;
  coverage: number;
  premium: number;
}
export interface Insurance {
  life: InsurancePolicy;
  health: InsurancePolicy;
  property: InsurancePolicy;
  disability: InsurancePolicy;
}

export type GoalCategory = "retirement" | "education" | "home" | "custom";
export type GoalPriority = "high" | "medium" | "low";
export interface Goal {
  id: string;
  name: string;
  category: GoalCategory;
  targetAmount: number;
  targetDate: string; // ISO date
  priority: GoalPriority;
  currentSaved?: number;
  monthlyContribution?: number;
}

export interface WizardData {
  profile: PersonalProfile;
  income: Income;
  expenses: Expenses;
  assets: Assets;
  investments: Investments;
  liabilities: Liabilities;
  insurance: Insurance;
  goals: Goal[];
}

import type { WizardData, Goal, RiskTolerance } from "./types";

export interface AllocationBreakdown {
  equities: number;
  bonds: number;
  cash: number;
  alternatives: number;
}

export interface GoalAnalysis {
  goal: Goal;
  monthsRemaining: number;
  projectedValue: number;
  requiredMonthly: number;
  gap: number;
  status: "on-track" | "at-risk" | "shortfall";
}

export interface Recommendation {
  id: string;
  urgency: "high" | "medium" | "low";
  title: string;
  detail: string;
}

export interface AnalysisResult {
  totals: {
    monthlyIncome: number;
    monthlyExpenses: number;
    monthlyDebt: number;
    monthlyCashflow: number;
    totalAssets: number;
    totalLiabilities: number;
    totalInvestments: number;
    liquidCash: number;
    netWorth: number;
    annualIncome: number;
  };
  savingsRate: number;
  emergencyMonths: number;
  debtToIncome: number;
  insuranceGap: number; // recommended - actual life coverage
  recommendedLifeCoverage: number;
  currentAllocation: AllocationBreakdown;
  recommendedAllocation: AllocationBreakdown;
  cashflowSplit: { expenses: number; debt: number; savings: number };
  goals: GoalAnalysis[];
  wealthScore: number;
  verdict: string;
  recommendations: Recommendation[];
}

const ASSUMED_RETURN = 0.07; // 7% annual

function fv(monthly: number, current: number, years: number, rate = ASSUMED_RETURN) {
  const r = rate / 12;
  const n = years * 12;
  const fvContrib = monthly * ((Math.pow(1 + r, n) - 1) / (r || 1));
  const fvCurrent = current * Math.pow(1 + r, n);
  return fvContrib + fvCurrent;
}

function requiredMonthly(target: number, current: number, years: number, rate = ASSUMED_RETURN) {
  const r = rate / 12;
  const n = years * 12;
  const fvCurrent = current * Math.pow(1 + r, n);
  const needed = target - fvCurrent;
  if (needed <= 0) return 0;
  return needed / ((Math.pow(1 + r, n) - 1) / (r || 1));
}

function idealAllocation(age: number, risk: RiskTolerance): AllocationBreakdown {
  let equity = Math.max(20, Math.min(95, 100 - age));
  if (risk === "conservative") equity -= 15;
  if (risk === "aggressive") equity += 12;
  equity = Math.max(15, Math.min(95, equity));
  const cash = 8;
  const alt = 5;
  const bonds = Math.max(0, 100 - equity - cash - alt);
  return { equities: equity, bonds, cash, alternatives: alt };
}

export function analyze(data: WizardData): AnalysisResult {
  const { income, expenses, assets, investments, liabilities, insurance, profile, goals } = data;

  const monthlyIncome = income.salary + income.rental + income.other;
  const monthlyExpenses =
    expenses.housing +
    expenses.utilities +
    expenses.insurancePremiums +
    expenses.food +
    expenses.transport +
    expenses.entertainment +
    expenses.discretionary;
  const monthlyDebt = Object.values(liabilities).reduce((s, l) => s + l.monthly, 0);
  const monthlyCashflow = monthlyIncome - monthlyExpenses - monthlyDebt;

  const totalLiabilities = Object.values(liabilities).reduce((s, l) => s + l.balance, 0);
  const totalInvestments = Object.values(investments).reduce((s, i) => s + i.value, 0);
  const totalAssets =
    assets.cash +
    assets.realEstate +
    assets.vehicles +
    assets.business +
    assets.valuables +
    totalInvestments;
  const netWorth = totalAssets - totalLiabilities;
  const annualIncome = monthlyIncome * 12;

  const savingsRate = monthlyIncome > 0 ? Math.max(0, monthlyCashflow / monthlyIncome) : 0;
  const emergencyMonths = monthlyExpenses > 0 ? assets.cash / monthlyExpenses : 0;
  const debtToIncome = monthlyIncome > 0 ? monthlyDebt / monthlyIncome : 0;

  const recommendedLifeCoverage = annualIncome * 10;
  const insuranceGap = Math.max(0, recommendedLifeCoverage - insurance.life.coverage);

  // allocation: classify investment buckets
  const equityVal = investments.stocks.value + investments.mutualFunds.value * 0.7;
  const bondVal = investments.bonds.value + investments.mutualFunds.value * 0.3 + investments.retirement.value * 0.4;
  const equityRetire = investments.retirement.value * 0.6;
  const cashVal = assets.cash;
  const altVal = investments.crypto.value + investments.commodities.value;
  const totalAlloc = equityVal + equityRetire + bondVal + cashVal + altVal;
  const currentAllocation: AllocationBreakdown =
    totalAlloc > 0
      ? {
          equities: ((equityVal + equityRetire) / totalAlloc) * 100,
          bonds: (bondVal / totalAlloc) * 100,
          cash: (cashVal / totalAlloc) * 100,
          alternatives: (altVal / totalAlloc) * 100,
        }
      : { equities: 0, bonds: 0, cash: 0, alternatives: 0 };

  const recommendedAllocation = idealAllocation(profile.age, profile.riskTolerance);

  // Goals
  const today = new Date();
  const goalsAnalysis: GoalAnalysis[] = goals.map((g) => {
    const target = new Date(g.targetDate);
    const monthsRemaining = Math.max(
      1,
      (target.getFullYear() - today.getFullYear()) * 12 + (target.getMonth() - today.getMonth()),
    );
    const years = monthsRemaining / 12;
    const current = g.currentSaved ?? 0;
    const monthly = g.monthlyContribution ?? 0;
    const projectedValue = fv(monthly, current, years);
    const req = requiredMonthly(g.targetAmount, current, years);
    const gap = g.targetAmount - projectedValue;
    let status: GoalAnalysis["status"] = "on-track";
    if (projectedValue < g.targetAmount * 0.95) status = "at-risk";
    if (projectedValue < g.targetAmount * 0.75) status = "shortfall";
    return {
      goal: g,
      monthsRemaining,
      projectedValue,
      requiredMonthly: req,
      gap,
      status,
    };
  });

  // Wealth score
  const savingsScore = Math.min(1, savingsRate / 0.25) * 25;
  const debtScore = Math.max(0, 1 - debtToIncome / 0.5) * 20;
  const emergencyScore = Math.min(1, emergencyMonths / 6) * 20;
  const insuranceScore =
    (insurance.life.has ? 1 : 0) *
      Math.min(1, insurance.life.coverage / Math.max(1, recommendedLifeCoverage)) *
      15;
  const allocDelta = Math.abs(currentAllocation.equities - recommendedAllocation.equities);
  const allocScore = Math.max(0, 1 - allocDelta / 40) * 20;
  const wealthScore = Math.round(savingsScore + debtScore + emergencyScore + insuranceScore + allocScore);

  let verdict = "Foundations need attention before scaling wealth.";
  if (wealthScore >= 80) verdict = "Your financial position is strong and well-diversified.";
  else if (wealthScore >= 60) verdict = "Solid footing — refine a few areas to compound faster.";
  else if (wealthScore >= 40) verdict = "Meaningful gaps are slowing your wealth trajectory.";

  // Recommendations
  const recs: Recommendation[] = [];
  if (emergencyMonths < 3) {
    recs.push({
      id: "r-emergency",
      urgency: "high",
      title: "Build your emergency fund",
      detail: `Your liquid cash covers only ${emergencyMonths.toFixed(1)} months of expenses. Prioritize reaching 4 months (${Math.round(monthlyExpenses * 4).toLocaleString()}) before increasing investment contributions.`,
    });
  }
  if (debtToIncome > 0.36) {
    recs.push({
      id: "r-dti",
      urgency: "high",
      title: "Reduce debt-to-income ratio",
      detail: `Debt payments are ${(debtToIncome * 100).toFixed(0)}% of income — above the 36% threshold. Refinance the highest-rate balance and accelerate payoff before adding new credit.`,
    });
  }
  if (savingsRate < 0.2 && monthlyIncome > 0) {
    recs.push({
      id: "r-savings",
      urgency: "medium",
      title: "Lift your savings rate above 20%",
      detail: `You are saving ${(savingsRate * 100).toFixed(0)}% of income. Trim discretionary spend by ${Math.max(200, Math.round((0.2 * monthlyIncome - monthlyCashflow))).toLocaleString()} per month to reach the 20% benchmark.`,
    });
  }
  const equityDelta = recommendedAllocation.equities - currentAllocation.equities;
  if (Math.abs(equityDelta) > 8) {
    recs.push({
      id: "r-alloc",
      urgency: "medium",
      title:
        equityDelta > 0
          ? `Increase equity allocation by ${Math.round(equityDelta)}%`
          : `Reduce equity allocation by ${Math.round(-equityDelta)}%`,
      detail: `Your current ${currentAllocation.equities.toFixed(0)}% equity weight doesn't match a ${profile.riskTolerance} profile at age ${profile.age}. Target ${recommendedAllocation.equities}% equities / ${recommendedAllocation.bonds}% fixed income.`,
    });
  }
  if (insuranceGap > 0 && annualIncome > 0) {
    recs.push({
      id: "r-insurance",
      urgency: insurance.life.has ? "medium" : "high",
      title: insurance.life.has ? "Top up life coverage" : "Secure life insurance",
      detail: `Recommended coverage is ${(recommendedLifeCoverage / 1000).toFixed(0)}k (10× income). You currently hold ${(insurance.life.coverage / 1000).toFixed(0)}k — a ${(insuranceGap / 1000).toFixed(0)}k gap exposing dependents.`,
    });
  }
  if (!insurance.disability.has && annualIncome > 0) {
    recs.push({
      id: "r-disability",
      urgency: "low",
      title: "Add disability income protection",
      detail: "A disability policy replacing 60–70% of income safeguards your highest asset — your earning power.",
    });
  }
  const atRiskGoal = goalsAnalysis.find((g) => g.status !== "on-track" && g.goal.priority === "high");
  if (atRiskGoal) {
    const delta = Math.max(0, atRiskGoal.requiredMonthly - (atRiskGoal.goal.monthlyContribution ?? 0));
    recs.push({
      id: "r-goal",
      urgency: "high",
      title: `Close the gap on "${atRiskGoal.goal.name}"`,
      detail: `Raise monthly contributions by ${Math.round(delta).toLocaleString()} to fund this priority goal on time at a 7% assumed return.`,
    });
  }

  // Pad to 4 if fewer
  if (recs.length < 4) {
    recs.push({
      id: "r-rebalance",
      urgency: "low",
      title: "Schedule an annual rebalance",
      detail: "Drift erodes risk targets. Rebalance at least once per year or when any sleeve moves ±5% from target.",
    });
  }

  const totalCashflowPositive = Math.max(0, monthlyCashflow);
  return {
    totals: {
      monthlyIncome,
      monthlyExpenses,
      monthlyDebt,
      monthlyCashflow,
      totalAssets,
      totalLiabilities,
      totalInvestments,
      liquidCash: assets.cash,
      netWorth,
      annualIncome,
    },
    savingsRate,
    emergencyMonths,
    debtToIncome,
    insuranceGap,
    recommendedLifeCoverage,
    currentAllocation,
    recommendedAllocation,
    cashflowSplit: {
      expenses: monthlyExpenses,
      debt: monthlyDebt,
      savings: totalCashflowPositive,
    },
    goals: goalsAnalysis,
    wealthScore: Math.max(0, Math.min(100, wealthScore)),
    verdict,
    recommendations: recs.slice(0, 6),
  };
}

export function formatCurrency(n: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(n || 0);
}

import rawData from '../data/productReportCard.json';

export type EvidenceType = 'Reported' | 'Guidance' | 'Estimate' | 'Analyst view' | 'Illustrative';
export type CriterionKey = 'growth' | 'monetization' | 'ai_fit' | 'cost_capital' | 'competitive';
export type LetterGrade = 'A' | 'B' | 'C' | 'D';
export type ProductGateRecommendation = 'Scale' | 'Optimize' | 'Partner/Lease' | 'Pause';
export type ReportSortMetric = 'grade' | 'growth' | 'monetization' | 'capital_intensity';

export interface WeightsConfig {
  growth: number;
  monetization: number;
  ai_fit: number;
  cost_capital: number;
  competitive: number;
}

export interface ProductScores {
  growth: number;
  monetization: number;
  ai_fit: number;
  cost_capital: number;
  competitive: number;
}

export interface ProductEvidenceItem {
  criterion: CriterionKey;
  label: string;
  value: string;
  proxy_note?: string;
  source: string;
  date: string;
  type: EvidenceType;
}

export interface ProductImprovement {
  title: string;
  impact_upside_pts: number;
  detail: string;
}

export interface StrengthItem {
  area: 'talent' | 'data' | 'distribution' | 'cash' | 'infrastructure';
  note: string;
}

export interface ConstraintItem {
  area: 'cost' | 'regulation' | 'competition' | 'execution';
  note: string;
}

export interface ProductCapability {
  score: number;
  strengths: StrengthItem[];
  constraints: ConstraintItem[];
}

export interface ProductActionItem {
  action: string;
  date: string;
  source: string;
  url: string;
}

export interface ProductModelLink {
  pillars: Array<'Reduce cost' | 'Increase revenue' | 'Protect cash flow'>;
  primary_pillar: 'Reduce cost' | 'Increase revenue' | 'Protect cash flow';
  recommended_gate: ProductGateRecommendation;
  connection_summary: string;
}

export interface ProductReportEntry {
  id: string;
  product: string;
  short_name: string;
  segment: string;
  product_revenue_disclosure: string;
  scores: ProductScores;
  improvement_upside: number;
  current_state: {
    working: string;
    not_working: string;
  };
  evidence: ProductEvidenceItem[];
  improvements: ProductImprovement[];
  capability: ProductCapability;
  current_actions: ProductActionItem[];
  model_link: ProductModelLink;
  data_type: EvidenceType;
  as_of: string;
}

export interface EvaluatedProduct extends ProductReportEntry {
  compositeScore: number;
  grade: LetterGrade;
  capitalIntensityIndex: number;
  fixPriorityScore: number;
}

export interface SourceReference {
  name: string;
  date: string;
  type: EvidenceType;
  url: string;
}

export interface ReportCardDataset {
  as_of: string;
  default_weights: WeightsConfig;
  sourced_brief_context: Record<string, string>;
  products: ProductReportEntry[];
  sources_list: SourceReference[];
}

export const REPORT_CARD_DATA = rawData as ReportCardDataset;

export const DEFAULT_WEIGHTS: WeightsConfig = {
  ...REPORT_CARD_DATA.default_weights,
};

export const CRITERION_META: Array<{
  key: CriterionKey;
  label: string;
  shortLabel: string;
  analystHint: string;
  simpleHint: string;
}> = [
  {
    key: 'growth',
    label: 'Growth',
    shortLabel: 'Growth',
    simpleHint: 'How fast users, usage, or demand are expanding',
    analystHint: 'DAP/MAU velocity, impression expansion, and unit adoption trajectories',
  },
  {
    key: 'monetization',
    label: 'Monetization',
    shortLabel: 'Money',
    simpleHint: 'How well this product turns usage into real revenue today',
    analystHint: 'Disclosed segment sales, ad RPM contribution, and revenue run rate',
  },
  {
    key: 'ai_fit',
    label: 'Strategic fit with AI',
    shortLabel: 'AI fit',
    simpleHint: 'How central this product is to Meta’s AI future',
    analystHint: 'Core synergy with Muse, Advantage+, Llama, and multimodal distribution',
  },
  {
    key: 'cost_capital',
    label: 'Cost & capital discipline',
    shortLabel: 'Cost discipline',
    simpleHint: 'Higher score = lighter cost & capex drag per dollar earned',
    analystHint: 'Inverse capital intensity index (100 − capex/loss burden score)',
  },
  {
    key: 'competitive',
    label: 'Competitive position',
    shortLabel: 'Moat',
    simpleHint: 'How strong Meta’s lead is versus rivals like Google, TikTok, or OpenAI',
    analystHint: 'Network effects, distribution moat, and switching costs',
  },
];

export function scoreToGrade(score: number): LetterGrade {
  if (score >= 80) return 'A';
  if (score >= 65) return 'B';
  if (score >= 50) return 'C';
  return 'D';
}

export function gradeLabel(grade: LetterGrade): string {
  if (grade === 'A') return 'Strong leader';
  if (grade === 'B') return 'Solid performer';
  if (grade === 'C') return 'Needs improvement';
  return 'Watch / heavy drag';
}

export function computeCompositeScore(scores: ProductScores, weights: WeightsConfig): number {
  const totalW =
    Math.max(0, weights.growth) +
    Math.max(0, weights.monetization) +
    Math.max(0, weights.ai_fit) +
    Math.max(0, weights.cost_capital) +
    Math.max(0, weights.competitive);

  if (totalW <= 0) {
    return Math.round(
      (scores.growth + scores.monetization + scores.ai_fit + scores.cost_capital + scores.competitive) / 5,
    );
  }

  const weighted =
    scores.growth * Math.max(0, weights.growth) +
    scores.monetization * Math.max(0, weights.monetization) +
    scores.ai_fit * Math.max(0, weights.ai_fit) +
    scores.cost_capital * Math.max(0, weights.cost_capital) +
    scores.competitive * Math.max(0, weights.competitive);

  return Math.round((weighted / totalW) * 10) / 10;
}

export function evaluateProducts(
  weights: WeightsConfig,
  products: ProductReportEntry[] = REPORT_CARD_DATA.products,
): EvaluatedProduct[] {
  return products.map((p) => {
    const compositeScore = computeCompositeScore(p.scores, weights);
    const grade = scoreToGrade(compositeScore);
    const capitalIntensityIndex = Math.max(0, Math.min(100, 100 - p.scores.cost_capital));
    const fixPriorityScore = Math.round(((p.improvement_upside * p.capability.score) / 100) * 10) / 10;
    return {
      ...p,
      compositeScore,
      grade,
      capitalIntensityIndex,
      fixPriorityScore,
    };
  });
}

export function sortEvaluatedProducts(
  items: EvaluatedProduct[],
  metric: ReportSortMetric,
  asc = false,
): EvaluatedProduct[] {
  const copy = [...items];
  copy.sort((a, b) => {
    const valA =
      metric === 'grade'
        ? a.compositeScore
        : metric === 'growth'
          ? a.scores.growth
          : metric === 'monetization'
            ? a.scores.monetization
            : a.capitalIntensityIndex;
    const valB =
      metric === 'grade'
        ? b.compositeScore
        : metric === 'growth'
          ? b.scores.growth
          : metric === 'monetization'
            ? b.scores.monetization
            : b.capitalIntensityIndex;
    return asc ? valA - valB : valB - valA;
  });
  return copy;
}

export function summarizePortfolio(evaluated: EvaluatedProduct[]) {
  const sortedByScore = sortEvaluatedProducts(evaluated, 'grade', false);
  const top3 = sortedByScore.slice(0, 3);
  const bottom3 = [...sortedByScore].reverse().slice(0, 3);
  const avgScore =
    evaluated.length > 0
      ? Math.round((evaluated.reduce((sum, p) => sum + p.compositeScore, 0) / evaluated.length) * 10) / 10
      : 0;
  const portfolioGrade = scoreToGrade(avgScore);
  const sortedByFixPriority = [...evaluated].sort((a, b) => b.fixPriorityScore - a.fixPriorityScore);
  const topFix = sortedByFixPriority[0];

  return {
    top3,
    bottom3,
    avgScore,
    portfolioGrade,
    sortedByFixPriority,
    topFix,
  };
}

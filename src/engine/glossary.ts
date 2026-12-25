export type FigureSourceType = 'Reported' | 'Guidance' | 'Estimate' | 'Illustrative';

export interface FigureInfoMeta {
  id: string;
  title: string;
  meaning: string;
  calculation: string;
  type: FigureSourceType;
  source?: string;
}

export const FIGURE_INFO: Record<string, FigureInfoMeta> = {
  capexGuidance: {
    id: 'capexGuidance',
    title: 'Annual AI Capex Base',
    meaning: 'Planned yearly spending on AI data centers, GPUs, custom silicon, and networking.',
    calculation: 'Baseline investment commitment ($135 B–$145 B range).',
    type: 'Guidance',
    source: 'Source brief FY2026 capex range',
  },
  cashHeadroom: {
    id: 'cashHeadroom',
    title: 'Cash Headroom',
    meaning: 'Capital freed up each year by running existing hardware harder and timing builds smarter.',
    calculation: 'Capex Base × (Utilization Gain % + Routing Gain % + Build Timing %)',
    type: 'Illustrative',
    source: '5–8% efficiency target range',
  },
  routingSaving: {
    id: 'routingSaving',
    title: 'Workload Routing Saving',
    meaning: 'Cost saved per 1,000 AI tasks by sending simple requests to a smaller, cheaper model.',
    calculation: 'Baseline (1,000 × Large Cost) − [Direct Large + Small Tier + Failed Escalations]',
    type: 'Illustrative',
    source: 'Unit-economics router model',
  },
  breakEvenPass: {
    id: 'breakEvenPass',
    title: 'Break-Even Pass Rate',
    meaning: 'Minimum accuracy the small model needs so escalations do not erase cost savings.',
    calculation: 'Small-Model Cost ÷ Large-Model Cost (expressed as %)',
    type: 'Estimate',
    source: 'Derived from per-task model pricing',
  },
  capitalReleased: {
    id: 'capitalReleased',
    title: 'Capital Released (Scale)',
    meaning: 'Share of the $140 B portfolio cleared for immediate investment because it beats both hurdles.',
    calculation: 'Sum of project budgets where Utilization ≥ Hurdle and Payback ≤ Hurdle',
    type: 'Illustrative',
    source: 'Stage-gate portfolio rules',
  },
  capitalDeferred: {
    id: 'capitalDeferred',
    title: 'Paused or Deferred Capital',
    meaning: 'Capital held back or shifted to partner leases until utilization or payback improves.',
    calculation: 'Sum of capital in Partner/Lease + Pause columns',
    type: 'Illustrative',
    source: 'Stage-gate portfolio rules',
  },
  netFcf: {
    id: 'netFcf',
    title: 'Projected Net Free Cash Flow',
    meaning: 'Cash remaining after paying for AI infrastructure, adjusted for efficiency gains and new AI revenue.',
    calculation: 'Operating Cash Flow − Gross Capex + Efficiency Saved + AI Revenue Contribution',
    type: 'Illustrative',
    source: 'Cash-flow waterfall bridge',
  },
  roiPayback: {
    id: 'roiPayback',
    title: 'Payback Period',
    meaning: 'Years required for cumulative AI cash returns to pay back the upfront capex investment.',
    calculation: 'Capex Base ÷ (Capex Base × Fleet Utilization % × Revenue Index)',
    type: 'Estimate',
    source: '5-year cumulative cash curve',
  },
  revenueStreams: {
    id: 'revenueStreams',
    title: 'Combined AI Revenue Streams',
    meaning: 'Illustrative annual revenue generated across Smarter Ads, WhatsApp Business AI, and Premium AI.',
    calculation: 'Sum of (Adoption % × Annual Price × Addressable Volume) across all 3 streams',
    type: 'Illustrative',
    source: 'Monetization lever calculator',
  },
  scorecardVerdict: {
    id: 'scorecardVerdict',
    title: 'Board Governance Verdict',
    meaning: 'Overall capital readiness check combining cash headroom, routing economics, and paused share.',
    calculation: 'Passes 3/3 = Healthy · 2/3 = Watch · 0–1/3 = At risk',
    type: 'Illustrative',
    source: 'Executive scorecard roll-up',
  },
};

export interface GlossaryItem {
  term: string;
  definition: string;
  formula?: string;
  sectionId: string;
  sectionLabel: string;
}

export const GLOSSARY_TERMS: GlossaryItem[] = [
  {
    term: 'Capex',
    definition: 'Capital expenditure: upfront money spent on long-lived physical assets like AI servers, GPUs, and data centers.',
    formula: 'Capex Base: $135 B–$145 B annual range',
    sectionId: 'cash-headroom',
    sectionLabel: 'Cash headroom',
  },
  {
    term: 'Free cash flow',
    definition: 'Cash a business generates from operations after paying for capital expenditures like data centers.',
    formula: 'Net FCF = Operating Cash Flow − Capex + Efficiency + AI Revenue',
    sectionId: 'cash-flow-bridge',
    sectionLabel: 'Cash-flow bridge',
  },
  {
    term: 'Utilization',
    definition: 'The percentage of total GPU and cluster capacity actively doing useful AI work rather than sitting idle.',
    formula: 'Active Compute Hours ÷ Total Available Cluster Hours',
    sectionId: 'capital-gate-board',
    sectionLabel: 'Capital gates',
  },
  {
    term: 'Payback',
    definition: 'The number of years it takes for an AI investment to earn back its upfront cost through new cash inflows.',
    formula: 'Capex ÷ Annual Cash Return',
    sectionId: 'cash-flow-bridge',
    sectionLabel: 'ROI & payback',
  },
  {
    term: 'Depreciation',
    definition: 'Accounting expense that spreads the cost of servers and buildings over their useful multi-year lifespan, lowering reported profit.',
    formula: 'Asset Cost ÷ Useful Life (typically 4–6 yrs for servers)',
    sectionId: 'cash-headroom',
    sectionLabel: 'Cash headroom',
  },
  {
    term: 'Routing',
    definition: 'Directing easy AI requests to fast, low-cost small models and saving expensive frontier models only for hard tasks.',
    formula: 'Routed Cost = Large Direct + Small Tier + Escalations',
    sectionId: 'unit-economics',
    sectionLabel: 'Workload router',
  },
  {
    term: 'Cash headroom',
    definition: 'Money freed up from an existing capital budget by boosting efficiency, avoiding waste, or phasing builds.',
    formula: 'Capex Base × (Utilization % + Routing % + Timing %)',
    sectionId: 'cash-headroom',
    sectionLabel: 'Cash headroom',
  },
  {
    term: 'False economy',
    definition: 'When routing to a cheap small model fails so often that retrying on the large model costs more than skipping the router.',
    formula: 'Occurs when Pass Rate ≤ (Small Cost ÷ Large Cost)',
    sectionId: 'unit-economics',
    sectionLabel: 'Workload router',
  },
];

export interface SectionCommandItem {
  id: string;
  title: string;
  subtitle: string;
}

export const COMMAND_SECTIONS: SectionCommandItem[] = [
  { id: 'overview', title: 'Overview & Headline KPIs', subtitle: 'Executive summary and $135B capex breakdown' },
  { id: 'cash-headroom', title: 'Cash Headroom Calculator', subtitle: 'Utilization, routing, and build-timing levers vs 5–8% range' },
  { id: 'unit-economics', title: 'Workload Router & Unit Economics', subtitle: 'Small vs large model cost per 1k tasks and false-economy guard' },
  { id: 'capital-gate-board', title: 'Stage-Gated Capital Board', subtitle: 'Drag 5 projects across Scale, Optimize, Partner/Lease, and Pause' },
  { id: 'cash-flow-bridge', title: 'Cash-Flow Bridge & ROI Payback', subtitle: 'FCF waterfall and 5-year break-even curve' },
  { id: 'board-scorecard', title: 'Board Scorecard', subtitle: 'Live Healthy / Watch / At risk governance verdict' },
  { id: 'compare-decide', title: 'Compare & Decide', subtitle: 'Side-by-side scenario deltas, recommendations, and export' },
  { id: 'product-report-card', title: 'Product Report Card', subtitle: '0–100 grades, weights, 2x2 matrix & fix priorities for 10 Meta products' },
  { id: 'revenue-canvas', title: 'Revenue Streams & Business Canvas', subtitle: '3 monetization engines and 9-block operating model' },
  { id: 'faq-section', title: 'Plain-Language FAQ', subtitle: '8 common questions answered simply' },
];

export interface TourStep {
  step: number;
  targetId: string;
  title: string;
  plainBody: string;
  analystBody: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    step: 1,
    targetId: 'overview',
    title: '1. The Core Challenge',
    plainBody:
      'Meta is investing roughly $135B–$145B in AI infrastructure. Without discipline, that spending squeezes profits and free cash flow.',
    analystBody:
      'Annual AI capex guidance ($135B–$145B) elevates depreciation and near-term FCF burn unless offset by compute efficiency.',
  },
  {
    step: 2,
    targetId: 'cash-headroom',
    title: '2. Unlock Cash Headroom',
    plainBody:
      'Use these sliders to see how running chips busier, routing simple tasks, and timing construction frees billions inside the same budget.',
    analystBody:
      'Headroom = Capex Base × (Utilization + Routing + Timing). Aim for the 5–8% target band to protect margins.',
  },
  {
    step: 3,
    targetId: 'unit-economics',
    title: '3. Route Tasks Safely',
    plainBody:
      'Sending easy queries to a smaller AI model saves money—unless quality drops too low and forces expensive retries.',
    analystBody:
      'If Quality Pass Rate falls below Cost_small / Cost_large, escalation penalties trigger a red False Economy alert.',
  },
  {
    step: 4,
    targetId: 'capital-gate-board',
    title: '4. Gate Capital by Performance',
    plainBody:
      'Drag project cards between columns or adjust the hurdles. Only projects that earn fast paybacks at high utilization scale immediately.',
    analystBody:
      'Five tranches ($140B total) sort automatically into Scale, Optimize, Partner/Lease, or Pause based on utilization and payback hurdles.',
  },
  {
    step: 5,
    targetId: 'compare-decide',
    title: '5. Compare, Optimize & Share',
    plainBody:
      'Compare two scenarios side by side, click "What should I change?" for an instant suggestion, or export a 1-page PDF brief.',
    analystBody:
      'Evaluate delta spreads across Low/Base/High/Custom presets, trigger the sensitivity recommender, or share URL-encoded parameters.',
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'What is Meta Optimora in one sentence?',
    a: 'It is an interactive decision tool showing how an AI company can spend ~$135B–$145B on data centers while protecting profits and free cash flow.',
  },
  {
    q: 'Are all the numbers in this app real Meta financials?',
    a: 'No. Only the ~$135B investment context and the 5–8% efficiency target range come from the source brief; all project sizes, model costs, and revenue projections are labeled Illustrative.',
  },
  {
    q: 'What is the difference between Simple and Analyst mode?',
    a: 'Simple mode translates every control into plain English with a one-line takeaway. Analyst mode reveals the underlying mathematical formulas, units, and assumptions.',
  },
  {
    q: 'Why does "False economy" appear when I lower the pass rate?',
    a: 'When a cheap small model fails too often, the system must re-run the request on the expensive large model—meaning you end up paying for both runs.',
  },
  {
    q: 'How do the four capital gate columns work?',
    a: 'Projects with high utilization and fast payback Scale immediately; low utilization triggers Optimize; high demand with slow payback uses Partner/Lease; missing both triggers Pause.',
  },
  {
    q: 'What does the "What should I change?" button do?',
    a: 'It scans your current model for the biggest bottleneck—such as failing routing quality, low headroom, or too much paused capital—and smoothly moves the most impactful slider.',
  },
  {
    q: 'Can I save or share my custom scenario with someone else?',
    a: 'Yes. Clicking "Copy shareable link" puts your exact slider settings into the web URL, and you can also print a one-page PDF brief or download a CSV.',
  },
  {
    q: 'How is this different from an official Meta product?',
    a: 'Meta Optimora is an independent concept prototype built purely for interactive strategic exploration and education.',
  },
];

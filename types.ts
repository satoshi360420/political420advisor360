// Base components for the Substrate Framework
interface SubstrateComponent {
  id: string;
  description: string;
}

export interface Problem extends SubstrateComponent {
  title: string;
}

export interface Claim {
  id: string;
  statement: string;
}

export interface Argument {
  id: string;
  title: string;
  frame: string; // The narrative/lens for this argument
  claims: Claim[];
}

// Re-structured analysis components
export interface Stakeholder {
  name: string;
  type: 'Organization' | 'Person' | 'Group';
  makesArgumentId: string; // Links stakeholder to a specific Argument ID
}

export interface StakeholderAnalysis_Old {
  proponents: Stakeholder[];
  opponents: Stakeholder[];
}

export interface ComparativeAnalysis_Old {
  jurisdiction: string;
  approach: string;
  outcome: string;
  lessonsLearned: string;
}

export interface ProposedSolution {
  id: string;
  suggestedStance: 'Full Support' | 'Support with Amendments' | 'Neutral / Watchful Waiting' | 'Full Opposition';
  justification: string;
  talkingPoints: string[];
}

// The main report structure, now aligned with Substrate
export interface PolicyAnalysisReport {
  executiveSummary: string;
  problem: Problem;
  contendingArguments: Argument[];
  stakeholderAnalysis: StakeholderAnalysis_Old;
  comparativeAnalysis: ComparativeAnalysis_Old[];
  proposedSolution: ProposedSolution;
}

// --- NEW TYPES FOR EXPANDED ANALYSIS ---

export interface SubstratePlan {
  scope: string;
  mission: string;
  challenges: {
    id: string;
    title: string;
    description: string;
  }[];
  goals: {
    id:string;
    description: string;
    relatesToChallengeIds: string[];
  }[];
  beliefs: {
    id: string;
    description: string;
  }[];
  strategies: {
    id: string;
    title: string;
    description: string;
    addressesChallengeIds: string[];
  }[];
  idealWorld: string[];
}

export interface PatternResult {
  patternTitle: string;
  output: string;
}

export interface SubstrateAnalysisReport {
  coreProblem: {
    title: string;
    description: string;
  };
  stakeholders: {
    type: "Organization" | "People" | "Group";
    name: string;
    stance: "Proponent" | "Opponent" | "Neutral" | "Mixed";
  }[];
  arguments: {
    title: string;
    claims: {
      statement: string;
      source: string;
    }[];
  }[];
  publicPerception: {
    title: string;
    description: string;
  };
  consequences: {
    shortTerm: string;
    longTerm: string;
  };
  aspirationVsRealityGap: string;
  synthesis: string;
}

// --- NEW TYPES FOR LEGISLATIVE AGENT ---
export interface WebSource {
  uri: string;
  title: string;
}

export interface AgentReport {
  report: string;
  sources: WebSource[];
}

// --- NEW TYPES FOR DRAFT COMPARISON ---
export interface DraftComparisonPoint {
  topic: string;
  drafts: {
    draftName: string;
    summaryOfApproach: string;
  }[];
  keyDifferences: string;
}

export interface DraftComparisonReport {
  overallSummary: string;
  comparisonPoints: DraftComparisonPoint[];
}

// --- NEW TYPES FOR POLICY INTELLIGENCE BRIEF (REPLACES COMPREHENSIVE REPORT) ---

export interface ArgumentAnalysis {
  pro: Argument[];
  con: Argument[];
}

export interface PartyStance {
  party: string;
  draftName: string;
  position: string;
  notableClause: string;
}

export interface SocialMediaSentiment {
  hashtag: string;
  proPercentage: number;
  antiPercentage: number;
  neutralPercentage: number;
  commonQuotes: string[];
  notableCampaigns: string[];
}

export interface RegionalDistribution {
  summary: string;
}

export interface RiskImpactAnalysis {
  publicHealth: string;
  economic: string;
  socialCohesion: string;
  geopolitical?: string;
  regionalStability?: string;
}

export interface InternationalCaseStudy {
  country: string;
  policyName?: string;
  summary: string;
  source?: string;
}

export interface BriefComparativeAnalysis {
    internationalCaseStudies: InternationalCaseStudy[];
    partyDraftComparison: PartyStance[];
}

export interface PolicySource {
    title: string;
    uri: string;
}

export interface PolicyIntelligenceBrief {
  title: string;
  executiveSummary: string;
  argumentAnalysis: ArgumentAnalysis;
  partyStances: PartyStance[];
  stakeholders: EnhancedStakeholder[];
  regionalDistribution: RegionalDistribution;
  socialMediaSentiment: SocialMediaSentiment[];
  riskImpactAnalysis: RiskImpactAnalysis;
  comparativeAnalysis: BriefComparativeAnalysis;
  recommendations: string[];
  sources: PolicySource[];
  legislativeResearch: AgentReport; // from the web search step
}

export type PolicyIntelligenceBriefAnalysisPart = Omit<PolicyIntelligenceBrief, 'legislativeResearch'>;

// --- NEW TYPES FOR CYBER INTELLIGENCE DOSSIER ---

export interface BiographicalProfile {
    fullName: string;
    aliases: string[];
    dateOfBirth?: string;
    nationality?: string;
    summary: string;
    background: string;
    knownAssociates: string[];
}

export interface PublicProfile {
    socialMediaLinks: {
        platform: string; // e.g., 'X (Twitter)', 'Facebook', 'LinkedIn'
        url: string;
    }[];
    publicStatementsOrQuotes: string[];
    publicActivities: string[];
}

export interface RiskAssessment {
    overallRiskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
    riskSummary: string;
    specificRisks: {
        riskType: string; // e.g., 'Financial', 'Reputational', 'Security'
        riskVector: string; // e.g., 'Online Activity', 'Political Affiliations', 'Business Dealings'
        description: string;
        likelihood: 'Low' | 'Medium' | 'High';
        impact: 'Minor' | 'Moderate' | 'Severe';
        mitigation?: string;
    }[];
}

export interface NetworkNode {
    id: string; // Name of person or entity
    type: 'Person' | 'Organization' | 'Location' | 'Event';
    connection: string; // Description of connection to the target person
    strength: 'Weak' | 'Moderate' | 'Strong';
    source: string; // URL or description of source for this connection
}

export interface NetworkMap {
    summary: string;
    nodes: NetworkNode[];
}

export interface CyberIntelligenceDossier {
    personOfInterest: string;
    executiveSummary: string;
    biographicalProfile: BiographicalProfile;
    publicProfile: PublicProfile;
    riskAssessment: RiskAssessment;
    networkMap: NetworkMap;
    sources: WebSource[];
}

// --- NEW TYPES FOR UPGRADED PARLIAMENTARY INTELLIGENCE BRIEFING ---

export interface PolicyCredibilityScore {
    overallScore: number; // 0-100
    components: {
        name: 'Draft Completeness' | 'Enforcement Feasibility' | 'Stakeholder Pushback Risk' | 'Public Alignment';
        score: number; // 0-100
        rationale: string;
    }[];
}

export interface InternalStrategy {
    strategicNarrativeAngles: {
        angle: string;
        rationale: string;
    }[];
    talkingPoints: {
        audience: 'Press' | 'Parliament Floor' | 'Community Organizers' | 'Social Media Influencers';
        points: {
            point: string;
            rationale: string;
        }[];
    }[];
    rebuttals: {
        opposingArgument: string;
        suggestedRebuttal: string;
    }[];
}

export interface EnhancedStakeholder {
    name: string;
    category: string; // e.g., 'Government', 'Private Sector', 'Union'
    stance: 'Pro' | 'Con' | 'Neutral' | 'Mixed';
    influenceLevel: 'Low' | 'Medium' | 'High' | 'Critical';
    summary: string;
    politicalConnections: {
        person: string;
        connection: string;
        source: string;
    }[];
    financials?: {
        performance: {
            year: string;
            revenue: string;
            netProfit: string;
        }[];
        redFlags: string[];
    };
}

export interface PublicDebateLandscape {
    hashtag: string;
    proPercent: number;
    antiPercent: number;
    neutralPercent: number;
    mostCitedConcerns: string[];
    argumentClusters: {
        theme: string;
        summary: string;
        representativeQuotes: string[];
    }[];
}

export interface LegislativeTimelineEvent {
    date: string;
    event: string;
    significance: string;
}

export interface CrossReferenceAnalysis {
    connections: {
        sourceSection: string;
        targetSection: string;
        analysis: string;
    }[];
    contradictions: {
        statementA: string;
        statementB: string;
        analysis: string;
    }[];
}

export interface MediaNarrativeItem {
    outlet: string;
    stance: 'Supportive' | 'Critical' | 'Neutral' | 'Mixed';
    narrativeFrame: string;
    keyQuote: string;
}

export interface InDepthClauseAnalysis {
    introduction: string;
    sections: {
        sectionTitle: string;
        problemAnalysis: string;
        clauseBreakdown?: {
            identifier: string;
            analysis: string;
        }[];
        impactAnalysis?: string;
    }[];
}

export interface AntiMonopolyAnalysis {
    shameReport: string[];
    regulatoryDelayAnalysis: {
        tactic: string;
        duration: string;
        economicLoss: string;
    }[];
    economicImpactCorrelation: {
        topic: string;
        analysis: string;
    }[];
    barriersToEntry: {
        clause: string;
        analysis: string;
    }[];
    exploitationTactics: string[];
    conflictsOfInterest: {
        person: string;
        role: string;
        beneficiaryCompany: string;
        relationshipToBeneficiary: string;
        analysisOfConflict: string;
    }[];
    victimsOfPolicy: string[];
}

export interface EnhancedPartyDraftComparison {
    party: string;
    position: string;
    riskPositioning: string;
    notableClause: string;
}

export interface IntelligenceBriefing {
  topic: string;
  executiveSummary: string;
  historicalContext?: string;
  legislativeContext?: string;
  policyCredibilityScore: PolicyCredibilityScore;
  internalStrategy: InternalStrategy;
  stakeholders: EnhancedStakeholder[];
  publicDebateLandscape: PublicDebateLandscape;
  partyDraftComparison: EnhancedPartyDraftComparison[];
  inDepthClauseAnalysis: InDepthClauseAnalysis;
  antiMonopolyAnalysis: AntiMonopolyAnalysis;
  riskImpactAnalysis: RiskImpactAnalysis;
  legislativeTimeline: LegislativeTimelineEvent[];
  crossReferenceAnalysis: CrossReferenceAnalysis;
  mediaNarrativeAnalysis: MediaNarrativeItem[];
  comparativeAnalysis: InternationalCaseStudy[];
  sources: WebSource[];
  agentReport: AgentReport;
}

export interface InfographicData {
  title: string;
  keyPoints: {
    icon: string; 
    text: string;
    value: string;
  }[];
  mainVisual: {
    type: 'bar_chart' | 'timeline' | 'map' | 'list';
    data: any;
    caption: string;
  };
  conclusion: string;
}

// --- NEW TYPES FOR PROCUREMENT ANALYSIS REPORT ---

export interface ProcurementFindingItem {
  priorityRank: number;
  itemCategory: string;
  standardSpecification: string;
  fmvBenchmarkPerUnit: number;
  totalUnitsSampled: number;
  totalBudgetedCostSampled: number;
  highestBMAUnitPriceFound: number | string;
  avgOverpaymentPerUnit: number | string;
  avgPercentOverFMV: number | string;
  totalSampleOverpayment: number;
  keyDistrictsInvolved: string[];
  notesFromBudgetDoc: string;
  killerQuestion: string;
  marketReferenceSource: string;
}

export interface ProcurementAnalysisReport {
  reportTitle: string;
  reportDate: string;
  preparedFor: string;
  executiveSummary: {
    title: string;
    overallFinding: string;
    quantifiedWasteExample: string;
    systemicIssueRate: string;
    potentialAnnualSavings: string;
  };
  methodology: {
    title: string;
    steps: string[];
  };
  findingsComparisonTable: {
    title: string;
    items: ProcurementFindingItem[];
  };
  callToAction: {
    title: string;
    keyDemands: string[];
    ourGoal: string;
  };
  appendixMarketReferences: {
    title: string;
    references: {
      item: string;
      urls: string[];
    }[];
  };
  disclaimer: string;
}


// --- UNION TYPE FOR ALL ANALYSIS RESULTS ---

export type AnalysisResult =
  | { type: 'comprehensive'; data: PolicyIntelligenceBrief }
  | { type: 'dossier'; data: CyberIntelligenceDossier }
  | { type: 'briefing'; data: IntelligenceBriefing }
  | { type: 'plan'; data: SubstratePlan }
  | { type: 'procurement'; data: ProcurementAnalysisReport }
  | { type: 'agent_report'; data: AgentReport }
  | { type: 'pattern'; data: PatternResult };
  
// --- TYPE FOR KNOWLEDGE BASE ---
export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface SavedReport {
  id: string;
  originalPrompt: string;
  result: AnalysisResult;
  timestamp: string;
  comments?: Comment[];
}

// --- TYPES FOR FURTHER INVESTIGATION CHAT ---
export interface ChatMessage {
    id:string;
    role: 'user' | 'model';
    text: string;
}

export type InvestigationContext = AnalysisResult['data'];
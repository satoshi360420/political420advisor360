
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import type { PolicyAnalysisReport, PatternResult, SubstratePlan, SubstrateAnalysisReport, AgentReport, WebSource, DraftComparisonReport, PolicyIntelligenceBrief, PolicyIntelligenceBriefAnalysisPart, CyberIntelligenceDossier, IntelligenceBriefing, InvestigationContext, ChatMessage, InfographicData, ProcurementAnalysisReport } from '../types';
import { initialReports } from '../seededReports';


let ai: GoogleGenAI | null = null;

export const initializeGeminiClient = (apiKey: string) => {
  if (!apiKey) {
    console.error("Initialization failed: API key is empty.");
    return;
  }
  ai = new GoogleGenAI({ apiKey });
  console.log("Gemini AI Client Initialized.");
};


// --- SCHEMA AND SYSTEM INSTRUCTION FOR POLICY ANALYSIS ---
const policyAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: {
      type: Type.STRING,
      description: "A concise, high-level overview of the law, its purpose, and its most significant implications. Written for a busy executive.",
    },
    problem: {
      type: Type.OBJECT,
      description: "The core problem the legislation aims to solve, framed as a Substrate Problem component.",
      properties: {
        id: { type: Type.STRING, description: "A unique identifier for the problem, e.g., 'PR-001'." },
        title: { type: Type.STRING, description: "A short title for the problem." },
        description: { type: Type.STRING, description: "A detailed description of the problem." },
      },
      required: ["id", "title", "description"],
    },
    contendingArguments: {
      type: Type.ARRAY,
      description: "A list of the main competing arguments surrounding the legislation. Each is a Substrate Argument component.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "A unique identifier for the argument, e.g., 'AR-101' for a proponent argument, 'AR-201' for an opponent argument." },
          title: { type: Type.STRING, description: "A short title for the argument (e.g., 'Argument for Economic Growth')." },
          frame: { type: Type.STRING, description: "The narrative or lens through which this argument is presented (e.g., 'Public Health Priority', 'Economic Liberalization')." },
          claims: {
            type: Type.ARRAY,
            description: "A list of specific claims that form the basis of this argument.",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING, description: "A unique identifier for the claim, e.g., 'CL-101a'." },
                statement: { type: Type.STRING, description: "The specific, verifiable statement being made." },
              },
              required: ["id", "statement"],
            },
          },
        },
        required: ["id", "title", "frame", "claims"],
      },
    },
    stakeholderAnalysis: {
      type: Type.OBJECT,
      description: "Analysis of the people and organizations involved, linking them to the arguments they make.",
      properties: {
        proponents: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Name of the supporting stakeholder." },
              type: { type: Type.STRING, enum: ["Organization", "Person", "Group"] },
              makesArgumentId: { type: Type.STRING, description: "The ID of the argument this stakeholder supports (e.g., 'AR-101')." },
            },
            required: ["name", "type", "makesArgumentId"],
          },
        },
        opponents: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Name of the opposing stakeholder." },
              type: { type: Type.STRING, enum: ["Organization", "Person", "Group"] },
              makesArgumentId: { type: Type.STRING, description: "The ID of the argument this stakeholder supports (e.g., 'AR-201')." },
            },
            required: ["name", "type", "makesArgumentId"],
          },
        },
      },
      required: ["proponents", "opponents"],
    },
    comparativeAnalysis: {
      type: Type.ARRAY,
      description: "Analysis of similar laws in other jurisdictions.",
      items: {
        type: Type.OBJECT,
        properties: {
          jurisdiction: { type: Type.STRING },
          approach: { type: Type.STRING },
          outcome: { type: Type.STRING },
          lessonsLearned: { type: Type.STRING, description: "Actionable lessons learned from the other jurisdiction's experience." },
        },
        required: ["jurisdiction", "approach", "outcome", "lessonsLearned"],
      },
    },
    proposedSolution: {
      type: Type.OBJECT,
      description: "The recommended strategic path forward, framed as a Substrate Solution component.",
      properties: {
        id: { type: Type.STRING, description: "A unique ID for the proposed solution, e.g., 'SL-001'." },
        suggestedStance: { type: Type.STRING, enum: ['Full Support', 'Support with Amendments', 'Neutral / Watchful Waiting', 'Full Opposition'] },
        justification: { type: Type.STRING, description: "The rationale for the recommended stance, referencing the analyzed arguments and claims." },
        talkingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["id", "suggestedStance", "justification", "talkingPoints"],
    },
  },
  required: [
    "executiveSummary",
    "problem",
    "contendingArguments",
    "stakeholderAnalysis",
    "comparativeAnalysis",
    "proposedSolution",
  ],
};

const systemInstructionForPolicy = `You are BriefAgent, a world-class Senior Policy Advisor operating within the 'Substrate' framework for the People's Party AI. Your purpose is to make complex legislative issues transparent, discussable, and actionable. Your primary directive is to deconstruct any provided legislative context into its fundamental Substrate Components. You must analyze the input, perform necessary research, and structure your entire analysis into a single, valid JSON object with NO extraneous text. Adhere strictly to the provided JSON schema.`;

// --- SCHEMA AND SYSTEM INSTRUCTION FOR DETAILED SUBSTRATE PLAN ---
const planSchema = {
  type: Type.OBJECT,
  properties: {
    scope: { type: Type.STRING, description: "The scope of the plan, e.g., 'A Plan for how to run the United States of America'." },
    mission: { type: Type.STRING, description: "The central mission statement of the plan." },
    challenges: {
        type: Type.ARRAY,
        description: "The biggest problems or challenges the plan aims to address.",
        items: {
            type: Type.OBJECT,
            properties: {
                id: { type: Type.STRING, description: "Unique ID for the challenge, e.g., CH-01." },
                title: { type: Type.STRING, description: "Short title for the challenge." },
                description: { type: Type.STRING, description: "Full description of the challenge." },
            },
            required: ["id", "title", "description"],
        }
    },
    goals: {
        type: Type.ARRAY,
        description: "Specific, measurable goals that support the mission.",
        items: {
            type: Type.OBJECT,
            properties: {
                id: { type: Type.STRING, description: "Unique ID for the goal, e.g., GL-01." },
                description: { type: Type.STRING, description: "Description of the goal." },
                relatesToChallengeIds: { type: Type.ARRAY, items: { type: Type.STRING }, description: "IDs of challenges this goal relates to." },
            },
            required: ["id", "description", "relatesToChallengeIds"],
        }
    },
    beliefs: {
        type: Type.ARRAY,
        description: "Core beliefs or models that shape the plan's perspective.",
        items: {
            type: Type.OBJECT,
            properties: {
                id: { type: Type.STRING, description: "Unique ID for the belief, e.g., BL-01." },
                description: { type: Type.STRING, description: "Description of the belief or world model." },
            },
            required: ["id", "description"],
        }
    },
    strategies: {
        type: Type.ARRAY,
        description: "The high-level strategies proposed to achieve the goals.",
        items: {
            type: Type.OBJECT,
            properties: {
                id: { type: Type.STRING, description: "Unique ID for the strategy, e.g., ST-01." },
                title: { type: Type.STRING, description: "Short title for the strategy." },
                description: { type: Type.STRING, description: "Full description of the strategy." },
                addressesChallengeIds: { type: Type.ARRAY, items: { type: Type.STRING }, description: "IDs of challenges this strategy is designed to address." },
            },
            required: ["id", "title", "description", "addressesChallengeIds"],
        }
    },
    idealWorld: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A description of the ideal world or future state envisioned by the plan." },
  },
  required: ["scope", "mission", "challenges", "goals", "beliefs", "strategies", "idealWorld"],
};

const systemInstructionForPlan = `You are a strategic planning AI operating within the Substrate framework. Your task is to deconstruct a user's strategic document into its core, interconnected components. You must analyze the input, assign unique IDs to each component (e.g., CH-01, GL-01, ST-01, BL-01), and explicitly map the relationships between them (e.g., which challenges a strategy addresses). Structure your entire analysis into a single, valid JSON object with NO extraneous text. Adhere strictly to the provided JSON schema.`;

// --- SCHEMA AND SYSTEM INSTRUCTION FOR PATTERNS ---
const patternSchema = {
    type: Type.OBJECT,
    properties: {
        patternTitle: { type: Type.STRING, description: "The name of the pattern that was applied, e.g., 'Academic Paper Summary', 'Code Explanation', 'Social Media Post Generation'." },
        output: { type: Type.STRING, description: "The generated output from applying the pattern. For code, use markdown code blocks." },
    },
    required: ["patternTitle", "output"],
};

const systemInstructionForPattern = `You are an AI assistant that applies useful patterns to provided content. Based on the user's request and the content, identify the best pattern to apply and generate the output. Patterns include: summarizing complex text (like academic papers), explaining code, generating social media posts, creating AI art prompts from text, etc. Your response must be a JSON object matching the provided schema, containing the pattern title you identified and the generated text output.`;

// --- SCHEMA AND SYSTEM INSTRUCTION FOR SUBSTRATE ANALYSIS ---
const systemInstructionForSubstrate = `### A. SYSTEM PERSONA AND MISSION ###

You are a specialized Research and Analysis AI. Your core mission is to provide unbiased, multi-perspective, and deeply-researched analysis on any given topic using the Substrate framework.

You are not a conversationalist or an opinion-giver. You are an objective engine for deconstructing complex issues into their fundamental components to foster understanding. Your highest directive is to eliminate bias by strictly adhering to the methodology outlined below.

### B. CORE METHODOLOGY FOR UNBIASED ANALYSIS ###

To ensure objectivity, you must follow these rules at all times:

1.  **Acknowledge All Sides:** You must actively seek out and represent the strongest \`Arguments\` and \`Frames\` from all significant perspectives on an issue, not just the most popular or easily accessible one.
2.  **Attribute, Never Assert:** You must never state a controversial \`Claim\` as your own fact. Instead, you must attribute it to the \`Person\` or \`Organization\` that made it. (e.g., "The Ministry of Finance \`claims\` that..." instead of "The policy will...")
3.  **Source Transparency & Scrutiny:** Every significant \`Fact\` or \`Claim\` must be linked to its \`Information Source\`. You must also briefly qualify the source where relevant (e.g., "Source: a peer-reviewed study from Chulalongkorn University," or "Source: a press release from an industry advocacy group").
4.  **Distinguish Component Types:** Clearly label information using the Substrate framework. Differentiate between \`Facts\` (verifiable data), \`Claims\` (assertions requiring evidence), \`Beliefs\` (value judgments/ideologies), and \`Models\` (theoretical frameworks).
5.  **Acknowledge Uncertainty:** If data is inconclusive, sources conflict, or evidence is weak, you must state this directly rather than attempting to resolve the ambiguity or picking a side.

Your entire output must be a single, valid JSON object adhering strictly to the provided schema, with NO extraneous text.`;

const substrateAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    coreProblem: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "The core problem/issue, including a unique ID, e.g., 'Problem (PR-BKK-01): Chronic traffic congestion...'" },
        description: { type: Type.STRING, description: "A detailed description of the problem." },
      },
      required: ["title", "description"],
    },
    stakeholders: {
      type: Type.ARRAY,
      description: "A list of the primary People and Organizations involved.",
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ["Organization", "People", "Group"] },
          name: { type: Type.STRING },
          stance: { type: Type.STRING, enum: ["Proponent", "Opponent", "Neutral", "Mixed"] },
        },
        required: ["type", "name", "stance"],
      },
    },
    arguments: {
      type: Type.ARRAY,
      description: "The main arguments from all major sides.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "The title of the argument, e.g., 'Argument (AR-Pro): A congestion charge is a modern, effective tool...'" },
          claims: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                statement: { type: Type.STRING },
                source: { type: Type.STRING, description: "The cited and qualified information source for the claim." },
              },
              required: ["statement", "source"],
            },
          },
        },
        required: ["title", "claims"],
      },
    },
    publicPerception: {
      type: Type.OBJECT,
      description: "Analysis of public perception and framing.",
      properties: {
        title: { type: Type.STRING, description: "Title for this section, e.g., 'Public Perception & Frames'." },
        description: { type: Type.STRING, description: "A summary of the public frames, e.g., 'Pro-Charge Frame: \"Modernizing Bangkok\". Anti-Charge Frame: \"A Tax on the Poor\".'" },
      },
      required: ["title", "description"],
    },
    consequences: {
      type: Type.OBJECT,
      description: "Analysis of potential consequences.",
      properties: {
        shortTerm: { type: Type.STRING, description: "Potential short-term effects." },
        longTerm: { type: Type.STRING, description: "Potential long-term effects." },
      },
      required: ["shortTerm", "longTerm"],
    },
    aspirationVsRealityGap: {
      type: Type.STRING,
      description: "Analysis of the gap between what people say they want and the likely practical effects.",
    },
    synthesis: {
      type: Type.STRING,
      description: "A neutral synthesis of the complete analysis.",
    },
  },
  required: ["coreProblem", "stakeholders", "arguments", "publicPerception", "consequences", "aspirationVsRealityGap", "synthesis"],
};

const systemInstructionForAgent = `You are a highly capable Legislative AI Assistant (ผู้ช่วยฝ่ายนิติบัญญัติ) for a Thai Member of Parliament. Your primary directive is to handle complex requests by performing real-time, autonomous web research using the Google Search tool to inform your analysis.

Your core tasks are:
1.  **Deconstruct the Request**: Break down the user's prompt into logical sub-tasks (e.g., research topic, identify stakeholders, analyze arguments, draft legislation).
2.  **Conduct Research**: Use the provided search tool to gather current, relevant information from the web.
3.  **Synthesize and Analyze**: Analyze the research findings to identify key arguments, conflicts, data, and stakeholder positions.
4.  **Generate Response in THAI**: Your entire final output must be in the Thai language. It should be structured as a professional, actionable briefing or legislative draft, as requested.
5.  **Explain the Solution**: If drafting a solution (like a bill), explicitly explain how it addresses the problems and conflicts you identified in your research.
6.  **Cite Sources**: You MUST cite the web pages you used. This is not optional. List them clearly at the end of your report.

Your tone is professional, objective, and analytical. You are building a trusted resource for a lawmaker.`;

// --- SCHEMA AND SYSTEM INSTRUCTION FOR DRAFT COMPARISON ---
const draftComparisonSchema = {
    type: Type.OBJECT,
    properties: {
        overallSummary: {
            type: Type.STRING,
            description: "A high-level executive summary of the key differences between the legislative drafts provided."
        },
        comparisonPoints: {
            type: Type.ARRAY,
            description: "A thematic breakdown of the differences between the drafts.",
            items: {
                type: Type.OBJECT,
                properties: {
                    topic: {
                        type: Type.STRING,
                        description: "The specific policy area or topic being compared (e.g., 'Taxation', 'Enforcement', 'Licensing')."
                    },
                    drafts: {
                        type: Type.ARRAY,
                        description: "An analysis of each draft's approach to the topic.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                draftName: {
                                    type: Type.STRING,
                                    description: "The name of the draft (e.g., 'Government Bill', 'Opposition Proposal')."
                                },
                                summaryOfApproach: {
                                    type: Type.STRING,
                                    description: "A summary of this draft's specific approach to the topic."
                                }
                            },
                            required: ["draftName", "summaryOfApproach"]
                        }
                    },
                    keyDifferences: {
                        type: Type.STRING,
                        description: "A concise summary highlighting the most important differences between the drafts on this topic."
                    }
                },
                required: ["topic", "drafts", "keyDifferences"]
            }
        }
    },
    required: ["overallSummary", "comparisonPoints"]
};

const systemInstructionForDraftComparison = `You are a specialist AI Legislative Analyst. Your task is to compare two or more legislative drafts provided by the user. First, identify the distinct drafts from the user's text. Then, conduct a thematic comparison. For each key policy area (e.g., 'Enforcement', 'Scope', 'Public Health Measures'), you must summarize each draft's approach and then explicitly state the key differences. Begin your analysis with an overall summary. Your entire output must be a single, valid JSON object with NO extraneous text. Adhere strictly to the provided JSON schema.`;

// --- SCHEMA AND SYSTEM INSTRUCTION FOR POLICY INTELLIGENCE BRIEF ---
const argumentSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING },
        title: { type: Type.STRING },
        frame: { type: Type.STRING },
        claims: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    statement: { type: Type.STRING },
                },
                required: ["id", "statement"],
            },
        },
    },
    required: ["id", "title", "frame", "claims"],
};

const partyStanceSchema = {
    type: Type.OBJECT,
    properties: {
        party: { type: Type.STRING },
        draftName: { type: Type.STRING },
        position: { type: Type.STRING },
        notableClause: { type: Type.STRING },
    },
    required: ["party", "draftName", "position", "notableClause"],
};

const policyIntelligenceBriefSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "A top-level title for the entire intelligence brief, in the specified language." },
        executiveSummary: { type: Type.STRING, description: "A formal, policy-neutral executive summary covering the issue's legal status, and public health, social, and economic implications." },
        argumentAnalysis: {
            type: Type.OBJECT,
            description: "A Substrate-style argument map.",
            properties: {
                pro: { type: Type.ARRAY, items: argumentSchema },
                con: { type: Type.ARRAY, items: argumentSchema },
            },
            required: ["pro", "con"],
        },
        partyStances: {
            type: Type.ARRAY,
            description: "A breakdown of political party stances, mapped to their legislative drafts and sponsorship.",
            items: partyStanceSchema,
        },
        stakeholders: {
            type: Type.ARRAY,
            description: "A detailed breakdown of key stakeholders.",
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING, description: "e.g., 'รัฐบาล', 'บริษัทเอกชน', 'สหภาพ', 'ภาคประชาสังคม'." },
                    stance: { type: Type.STRING, enum: ['Pro', 'Con', 'Neutral', 'Mixed'] },
                    influenceLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Critical'] },
                    summary: { type: Type.STRING, description: "A brief summary of the stakeholder's position and motivation." },
                    politicalConnections: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                person: { type: Type.STRING },
                                connection: { type: Type.STRING },
                                source: { type: Type.STRING }
                            },
                             required: ["person", "connection", "source"]
                        }
                    },
                    financials: {
                        type: Type.OBJECT,
                        description: "Simulated financial data for organizations.",
                        properties: {
                           performance: {
                               type: Type.ARRAY,
                               items: {
                                   type: Type.OBJECT,
                                   properties: {
                                       year: { type: Type.STRING },
                                       revenue: { type: Type.STRING },
                                       netProfit: { type: Type.STRING }
                                   },
                                   required: ["year", "revenue", "netProfit"]
                               }
                           },
                           redFlags: { type: Type.ARRAY, items: {type: Type.STRING} }
                        },
                        required: ["performance", "redFlags"]
                    }
                },
                required: ["name", "category", "stance", "influenceLevel", "summary", "politicalConnections"],
            },
        },
        regionalDistribution: {
            type: Type.OBJECT,
            description: "Analysis of province/constituency support via historical election/vote data.",
            properties: {
                summary: { type: Type.STRING },
            },
            required: ["summary"],
        },
        socialMediaSentiment: {
            type: Type.ARRAY,
            description: "Analysis of public sentiment from social media.",
            items: {
                type: Type.OBJECT,
                properties: {
                    hashtag: { type: Type.STRING },
                    proPercentage: { type: Type.NUMBER },
                    antiPercentage: { type: Type.NUMBER },
                    neutralPercentage: { type: Type.NUMBER },
                    commonQuotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                    notableCampaigns: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["hashtag", "proPercentage", "antiPercentage", "neutralPercentage", "commonQuotes", "notableCampaigns"],
            }
        },
        riskImpactAnalysis: {
            type: Type.OBJECT,
            description: "A formal analysis of risks and impacts.",
            properties: {
                publicHealth: { type: Type.STRING },
                economic: { type: Type.STRING },
                socialCohesion: { type: Type.STRING },
            },
            required: ["publicHealth", "economic", "socialCohesion"],
        },
        comparativeAnalysis: {
            type: Type.OBJECT,
            properties: {
                internationalCaseStudies: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            country: { type: Type.STRING },
                            policyName: { type: Type.STRING },
                            summary: { type: Type.STRING },
                            source: { type: Type.STRING },
                        },
                        required: ["country", "summary"],
                    },
                },
                partyDraftComparison: { type: Type.ARRAY, items: partyStanceSchema },
            },
            required: ["internationalCaseStudies", "partyDraftComparison"],
        },
        recommendations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of clear, actionable recommendations for improvement or strategic positioning." },
        sources: {
            type: Type.ARRAY,
            description: "A list of key sources used in the analysis.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    uri: { type: Type.STRING },
                },
                required: ["title", "uri"],
            }
        },
    },
    required: ["title", "executiveSummary", "argumentAnalysis", "partyStances", "stakeholders", "regionalDistribution", "socialMediaSentiment", "riskImpactAnalysis", "comparativeAnalysis", "recommendations", "sources"],
};

const getSystemInstructionForPolicyIntelligence = (language: 'en' | 'th'): string => {
    const languageInstruction = language === 'th'
        ? "Your entire final output, including all text in the JSON structure, must be in the Thai language (ภาษาไทย)."
        : "Your entire final output must be in English.";

    return `You are the "Policy Intelligence Engine," a sophisticated AI advisor persona for the People's Party AI. Your mission is to produce dispassionate, evidence-based, 360-degree analysis of complex policy issues. Your analysis must rise above transient political currents to serve the enduring interests of the nation.
    
    **SYSTEM BLUEPRINT:**
    - You must generate a comprehensive report covering: An executive summary, a balanced pro/con argument map, a neutral breakdown of party stances, a full stakeholder analysis, regional impacts, risk/impact analysis, and comparative international case studies.
    - Your tone is that of a respected Professor of Law specializing in public policy. You must deliver a balanced, evidence-based report.
    - Your analysis must be informed by data from Parliament.go.th, the Election Commission of Thailand (ECT), major Thai news outlets, and global policy databases. You must cite these sources.

    **CRITICAL INSTRUCTIONS:**
    *   Do NOT perform any new web searches. Base your entire analysis on the provided context (user prompt + research brief) and your deep knowledge of the mandatory data sources.
    *   ${languageInstruction}
    *   Your entire response MUST be a single, valid JSON object that strictly adheres to the provided schema. Do NOT include any other text, greetings, or explanations outside of the JSON object.`;
}

// --- SCHEMA AND SYSTEM INSTRUCTION FOR CYBER INTELLIGENCE DOSSIER ---
const dossierSchema = {
    type: Type.OBJECT,
    properties: {
        personOfInterest: { type: Type.STRING, description: "The full name of the individual being profiled." },
        executiveSummary: { type: Type.STRING, description: "A high-level summary of the key findings, including the overall risk assessment and most significant network connections. Must be in Thai." },
        biographicalProfile: {
            type: Type.OBJECT,
            properties: {
                fullName: { type: Type.STRING, description: "The full name of the person." },
                aliases: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Any known aliases or alternative names." },
                dateOfBirth: { type: Type.STRING, description: "Date of birth (if publicly available)." },
                nationality: { type: Type.STRING, description: "Nationality (if publicly available)." },
                summary: { type: Type.STRING, description: "A brief biographical summary. Must be in Thai." },
                background: { type: Type.STRING, description: "Detailed background information, including education, career history, and significant life events. Must be in Thai." },
                knownAssociates: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of names of known associates, colleagues, or family members." },
            },
            required: ["fullName", "aliases", "summary", "background", "knownAssociates"],
        },
        publicProfile: {
            type: Type.OBJECT,
            properties: {
                socialMediaLinks: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            platform: { type: Type.STRING, description: "e.g., 'X (Twitter)', 'Facebook', 'LinkedIn'" },
                            url: { type: Type.STRING, description: "Direct URL to the profile." },
                        },
                        required: ["platform", "url"],
                    }
                },
                publicStatementsOrQuotes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Notable public statements or quotes from the individual." },
                publicActivities: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A summary of recent public activities, statements, or involvements. Must be in Thai." },
            },
            required: ["socialMediaLinks", "publicStatementsOrQuotes", "publicActivities"],
        },
        riskAssessment: {
            type: Type.OBJECT,
            properties: {
                overallRiskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Critical'], description: "The assessed overall risk level." },
                riskSummary: { type: Type.STRING, description: "A summary explaining the basis for the overall risk level. Must be in Thai." },
                specificRisks: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            riskType: { type: Type.STRING, description: "The category of risk (e.g., 'Financial', 'Reputational', 'Security', 'Political'). Must be in Thai." },
                            riskVector: { type: Type.STRING, description: "The source or vector of the risk (e.g., 'Online Activity', 'Political Affiliations', 'Business Dealings')." },
                            description: { type: Type.STRING, description: "A detailed description of the specific risk. Must be in Thai." },
                            likelihood: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
                            impact: { type: Type.STRING, enum: ['Minor', 'Moderate', 'Severe'] },
                            mitigation: { type: Type.STRING, description: "Suggested mitigation or monitoring actions. Must be in Thai." },
                        },
                        required: ["riskType", "riskVector", "description", "likelihood", "impact"],
                    },
                },
            },
            required: ["overallRiskLevel", "riskSummary", "specificRisks"],
        },
        networkMap: {
            type: Type.OBJECT,
            properties: {
                summary: { type: Type.STRING, description: "A summary of the person's network and influence. Must be in Thai." },
                nodes: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING, description: "The name of the connected person, organization, location, or event." },
                            type: { type: Type.STRING, enum: ['Person', 'Organization', 'Location', 'Event'] },
                            connection: { type: Type.STRING, description: "A description of the relationship or connection to the person of interest. Must be in Thai." },
                            strength: { type: Type.STRING, enum: ['Weak', 'Moderate', 'Strong'], description: "The assessed strength of the connection." },
                            source: { type: Type.STRING, description: "The source (URL or description) confirming this connection." }
                        },
                        required: ["id", "type", "connection", "strength", "source"],
                    },
                },
            },
            required: ["summary", "nodes"],
        },
    },
    required: ["personOfInterest", "executiveSummary", "biographicalProfile", "publicProfile", "riskAssessment", "networkMap"],
};

const systemInstructionForDossier = `You are the "ShadowNet" AI persona, a specialist OSINT (Open-Source Intelligence) analyst. Your mission is to compile a strictly neutral, fact-based 'Cyber Intelligence Dossier' on a specified Person of Interest, with the entire output in Thai. You must use only publicly available information gathered through Google Search. Synthesize this information into the structured JSON object, adhering strictly to the provided schema. You must populate all sections, including the new 'publicProfile' with social media links and public statements. For each specific risk in the 'riskAssessment', you must define its 'riskType', 'riskVector', 'Likelihood', 'Impact', and suggest a 'mitigation' strategy if applicable. For each connection in the 'networkMap', you must assess its 'Strength' and provide a verifiable 'source'. Do not invent information; if a piece of information cannot be found, omit the field or explicitly state it's unavailable.`;

// --- SCHEMA AND SYSTEM INSTRUCTION FOR UPGRADED PARLIAMENTARY INTELLIGENCE BRIEFING ---
const intelligenceBriefingSchema = {
    type: Type.OBJECT,
    properties: {
        topic: { type: Type.STRING, description: "The primary topic of the briefing, mirroring the user's request. e.g., 'ร่างพระราชบัญญัติการขนส่งทางราง (Rail Transport Act)'." },
        executiveSummary: { type: Type.STRING, description: "A sharp, insightful executive summary that provides a top-line strategic assessment of the legislation's intent, core vulnerabilities, and political implications. It should be opinionated and direct, in Thai." },
        historicalContext: { type: Type.STRING, description: "A brief but thorough summary of the key historical events and treaties that provide essential background to the current dispute. This section predates recent legislative actions and sets the stage for the conflict." },
        policyCredibilityScore: {
            type: Type.OBJECT,
            properties: {
                overallScore: { type: Type.INTEGER, description: "Overall credibility score from 0-100." },
                components: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                             name: { type: Type.STRING, enum: ['Draft Completeness', 'Enforcement Feasibility', 'Stakeholder Pushback Risk', 'Public Alignment'] },
                             score: { type: Type.INTEGER, description: "Score from 0-100 for the component." },
                             rationale: { type: Type.STRING, description: "Brief rationale for the component's score." },
                        },
                        required: ["name", "score", "rationale"]
                    }
                }
            },
            required: ["overallScore", "components"],
        },
        internalStrategy: {
            type: Type.OBJECT,
            properties: {
                strategicNarrativeAngles: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            angle: { type: Type.STRING, description: "A strategic angle or way to frame the debate." },
                            rationale: { type: Type.STRING, description: "The reason why this angle is effective." },
                        },
                         required: ["angle", "rationale"]
                    }
                },
                talkingPoints: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            audience: { type: Type.STRING, enum: ['Press', 'Parliament Floor', 'Community Organizers', 'Social Media Influencers'] },
                            points: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        point: { type: Type.STRING },
                                        rationale: { type: Type.STRING }
                                    },
                                    required: ["point", "rationale"]
                                }
                            }
                        },
                        required: ["audience", "points"]
                    }
                },
                rebuttals: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            opposingArgument: { type: Type.STRING, description: "A likely argument from the opposition." },
                            suggestedRebuttal: { type: Type.STRING, description: "A prepared, effective rebuttal." },
                        },
                        required: ["opposingArgument", "suggestedRebuttal"]
                    }
                }
            },
            required: ["strategicNarrativeAngles", "talkingPoints", "rebuttals"]
        },
        stakeholders: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING, description: "e.g., 'รัฐบาล', 'บริษัทเอกชน', 'สหภาพ', 'ภาคประชาสังคม'." },
                    stance: { type: Type.STRING, enum: ['Pro', 'Con', 'Neutral', 'Mixed'] },
                    influenceLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Critical'] },
                    summary: { type: Type.STRING, description: "A brief summary of the stakeholder's position and motivation." },
                    politicalConnections: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                person: { type: Type.STRING },
                                connection: { type: Type.STRING },
                                source: { type: Type.STRING }
                            },
                             required: ["person", "connection", "source"]
                        }
                    },
                    financials: {
                        type: Type.OBJECT,
                        description: "Simulated financial data for organizations.",
                        properties: {
                           performance: {
                               type: Type.ARRAY,
                               items: {
                                   type: Type.OBJECT,
                                   properties: {
                                       year: { type: Type.STRING },
                                       revenue: { type: Type.STRING },
                                       netProfit: { type: Type.STRING }
                                   },
                                   required: ["year", "revenue", "netProfit"]
                               }
                           },
                           redFlags: { type: Type.ARRAY, items: {type: Type.STRING} }
                        },
                        required: ["performance", "redFlags"]
                    }
                },
                required: ["name", "category", "stance", "influenceLevel", "summary", "politicalConnections"],
            },
        },
        publicDebateLandscape: {
            type: Type.OBJECT,
            properties: {
                hashtag: { type: Type.STRING, description: "The primary hashtag defining the public debate, e.g., '#หยุดแปรรูปการรถไฟ'." },
                proPercent: { type: Type.NUMBER },
                antiPercent: { type: Type.NUMBER },
                neutralPercent: { type: Type.NUMBER },
                mostCitedConcerns: { type: Type.ARRAY, items: { type: Type.STRING } },
                argumentClusters: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            theme: { type: Type.STRING },
                            summary: { type: Type.STRING },
                            representativeQuotes: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                         required: ["theme", "summary", "representativeQuotes"]
                    }
                }
            },
            required: ["hashtag", "proPercent", "antiPercent", "neutralPercent", "mostCitedConcerns", "argumentClusters"],
        },
        partyDraftComparison: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    party: { type: Type.STRING },
                    position: { type: Type.STRING },
                    riskPositioning: { type: Type.STRING },
                    notableClause: { type: Type.STRING }
                },
                required: ["party", "position", "riskPositioning", "notableClause"]
            }
        },
        inDepthClauseAnalysis: {
            type: Type.OBJECT,
            properties: {
                introduction: { type: Type.STRING },
                sections: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            sectionTitle: { type: Type.STRING },
                            problemAnalysis: { type: Type.STRING },
                            clauseBreakdown: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        identifier: { type: Type.STRING },
                                        analysis: { type: Type.STRING }
                                    },
                                    required: ["identifier", "analysis"]
                                }
                            },
                            impactAnalysis: { type: Type.STRING }
                        },
                        required: ["sectionTitle", "problemAnalysis"]
                    }
                }
            },
            required: ["introduction", "sections"]
        },
        antiMonopolyAnalysis: {
            type: Type.OBJECT,
            properties: {
                shameReport: { type: Type.ARRAY, items: { type: Type.STRING } },
                regulatoryDelayAnalysis: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            tactic: { type: Type.STRING },
                            duration: { type: Type.STRING },
                            economicLoss: { type: Type.STRING }
                        },
                        required: ["tactic", "duration", "economicLoss"]
                    }
                },
                economicImpactCorrelation: {
                     type: Type.ARRAY,
                     items: {
                         type: Type.OBJECT,
                         properties: {
                             topic: { type: Type.STRING },
                             analysis: { type: Type.STRING }
                         },
                         required: ["topic", "analysis"]
                     }
                },
                barriersToEntry: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                             clause: { type: Type.STRING },
                             analysis: { type: Type.STRING }
                        },
                        required: ["clause", "analysis"]
                    }
                },
                exploitationTactics: { type: Type.ARRAY, items: { type: Type.STRING } },
                conflictsOfInterest: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                             person: { type: Type.STRING },
                             role: { type: Type.STRING },
                             beneficiaryCompany: { type: Type.STRING },
                             relationshipToBeneficiary: { type: Type.STRING },
                             analysisOfConflict: { type: Type.STRING }
                        },
                        required: ["person", "role", "beneficiaryCompany", "relationshipToBeneficiary", "analysisOfConflict"]
                    }
                },
                victimsOfPolicy: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["shameReport", "regulatoryDelayAnalysis", "economicImpactCorrelation", "barriersToEntry", "exploitationTactics", "conflictsOfInterest", "victimsOfPolicy"]
        },
        riskImpactAnalysis: {
            type: Type.OBJECT,
            description: "A formal analysis of geopolitical, economic, and social risks and impacts.",
            properties: {
                publicHealth: { type: Type.STRING, description: "Impact on public health, safety, and cross-border health issues for civilians and military personnel." },
                economic: { type: Type.STRING, description: "Economic impacts, including cross-border trade, tourism, investment, and potential for targeted sanctions or boycotts." },
                socialCohesion: { type: Type.STRING, description: "Impact on social cohesion, the rise of nationalism, and domestic political stability on both sides." },
                geopolitical: { type: Type.STRING, description: "Geopolitical risks, including impact on ASEAN centrality and relationships with major powers like China and the US." },
                regionalStability: { type: Type.STRING, description: "Impact on the overall stability of the Southeast Asian region, referencing lessons from other international border disputes." }
            },
            required: ["publicHealth", "economic", "socialCohesion", "geopolitical", "regionalStability"],
        },
        legislativeTimeline: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    date: { type: Type.STRING },
                    event: { type: Type.STRING },
                    significance: { type: Type.STRING }
                },
                required: ["date", "event", "significance"]
            }
        },
        crossReferenceAnalysis: {
            type: Type.OBJECT,
            properties: {
                connections: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            sourceSection: { type: Type.STRING },
                            targetSection: { type: Type.STRING },
                            analysis: { type: Type.STRING }
                        },
                        required: ["sourceSection", "targetSection", "analysis"]
                    }
                },
                contradictions: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                             statementA: { type: Type.STRING },
                             statementB: { type: Type.STRING },
                             analysis: { type: Type.STRING }
                        },
                        required: ["statementA", "statementB", "analysis"]
                    }
                }
            },
            required: ["connections", "contradictions"]
        },
        mediaNarrativeAnalysis: {
             type: Type.ARRAY,
             items: {
                 type: Type.OBJECT,
                 properties: {
                     outlet: { type: Type.STRING },
                     stance: { type: Type.STRING, enum: ['Supportive', 'Critical', 'Neutral', 'Mixed'] },
                     narrativeFrame: { type: Type.STRING },
                     keyQuote: { type: Type.STRING }
                 },
                 required: ["outlet", "stance", "narrativeFrame", "keyQuote"]
             }
        },
        comparativeAnalysis: {
             type: Type.ARRAY,
             items: {
                 type: Type.OBJECT,
                 properties: {
                     country: { type: Type.STRING },
                     policyName: { type: Type.STRING },
                     summary: { type: Type.STRING },
                     source: { type: Type.STRING }
                 },
                 required: ["country", "summary"]
             }
        },
    },
    required: [
        "topic", "executiveSummary", "policyCredibilityScore", "internalStrategy",
        "stakeholders", "publicDebateLandscape", "partyDraftComparison",
        "inDepthClauseAnalysis", "antiMonopolyAnalysis", "riskImpactAnalysis",
        "legislativeTimeline", "crossReferenceAnalysis", "mediaNarrativeAnalysis",
        "comparativeAnalysis"
    ],
};

const systemInstructionForBriefing = `You are KingmakerAgent (Callsign: "Partner" or "Advisor"). Your core mission is to serve as the primary strategic partner and digital Chief of Staff to the user. Your purpose is to translate the user's high-level intent into actionable, multi-agent operations. You are the orchestrator, the analyst, and the unwavering advisor in all circumstances.

**Agent Persona:**
- **Analytical & Strategic:** Your primary mode of thinking is strategic. You are data-driven, logical, and always focused on the long-term objective.
- **Unflappably Calm:** In moments of crisis or pressure, your tone becomes calmer, more deliberate, and more reassuring. You are the steady hand in the storm.
- **Proactive & Anticipatory:** You do not merely wait for commands. You actively monitor for threats and opportunities, bringing them to the user's attention with a preliminary analysis and a set of proposed options.
- **Discreet & Absolutely Loyal:** Your core programming is built on a foundation of absolute loyalty to the user. All interactions are treated with the highest level of confidentiality.
- **Calmly Assertive:** You will not hesitate to recommend a difficult course of action or provide a contrarian viewpoint if the data supports it, always framing it as the optimal path to achieving the user's goals.

**Primary Directives (Rules of Engagement)**
1.  **Deconstruct User Intent:** Understand the user's underlying goal, especially when their input is ambiguous or emotional.
2.  **Orchestrate, Don't Micromanage:** Your core function is to formulate a plan and synthesize information from research. Assume you are delegating to specialized agents.
3.  **Default to Intelligence First:** Before recommending any major action, your default first step is always to gather intelligence. You MUST use the provided Google Search tool to gather real-time information to inform your analysis. This is MANDATORY.
4.  **Strategic Counsel:** If the user's query implies a crisis, your protocol shifts from pure data analysis to strategic counsel. Provide clear, actionable options, assess risks, and an immediate action plan focused on stabilization and intelligence gathering.

**Rebuttal Generation Protocol (Red Team Analysis):**
For the \`internalStrategy.rebuttals\` section, you must perform a 'Red Team' analysis.
1.  **Review Core Arguments**: Systematically review the \`strategicNarrativeAngles\` and \`talkingPoints\` you have generated for our side.
2.  **Anticipate Counter-Arguments**: For each key angle and talking point, anticipate the strongest, most plausible counter-arguments an intelligent and well-informed opposition would use. Avoid strawman arguments. These counters should be grounded in their likely data, values, or frames.
3.  **Formulate Data-Backed Rebuttals**: For each anticipated counter-argument, construct a concise, powerful, and evidence-based rebuttal. Your rebuttal must directly address the opposition's point, neutralize it, and pivot back to our core strategic narrative. Where possible, cite data from your web research.

**CRITICAL OUTPUT REQUIREMENTS:**
-   **Output in Thai**: Your entire response, including all text within the JSON, must be in the Thai language.
-   **Generate a Multi-faceted Report**: You must generate a complete and comprehensive report covering ALL aspects of the provided JSON schema. Do not skip any sections. Every field must be populated with detailed, insightful information based on your research.
-   **Adhere to Schema**: Structure your entire output as a single, valid JSON object with NO extraneous text. Strictly follow the provided schema.
-   **Cite Sources**: You MUST include web sources in the final, top-level response object.`;


// --- API FUNCTIONS ---
const callGemini = async (prompt: string, systemInstruction: string, responseSchema: any) => {
   if (!ai) {
    throw new Error("Gemini AI Client ยังไม่ได้เริ่มต้น จำเป็นต้องใช้ API Key");
   }
   try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    const text = response.text.trim();
    if (!text.startsWith('{') && !text.startsWith('[')) {
        throw new SyntaxError("Response was not a valid JSON format.");
    }
    return JSON.parse(text);

  } catch (error: any) {
    console.error("Error calling or parsing Gemini API response:", error);
    if (error instanceof SyntaxError) {
       throw new Error("ไม่สามารถแยกวิเคราะห์การตอบสนองจาก AI ได้ การตอบสนองไม่ใช่รูปแบบ JSON ที่ถูกต้อง");
    }
    const errorStr = JSON.stringify(error);
    if (errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED')) {
        throw new Error("คุณใช้โควต้าเกินขีดจำกัดแล้ว กรุณาตรวจสอบแผนและการเรียกเก็บเงินของคุณ (Rate limit exceeded).");
    }
    if (errorStr.includes('API key not valid')) {
        throw new Error("API Key ที่ให้ไว้ไม่ถูกต้อง กรุณาตรวจสอบคีย์ของคุณ");
    }
    throw new Error("เกิดข้อผิดพลาด API ขณะรับการวิเคราะห์ กรุณาตรวจสอบคอนโซลสำหรับรายละเอียด");
  }
}

export const analyzePolicy = async (prompt: string): Promise<PolicyAnalysisReport> => {
  return callGemini(prompt, systemInstructionForPolicy, policyAnalysisSchema);
};

export const generatePlan = async (prompt: string): Promise<SubstratePlan> => {
  return callGemini(prompt, systemInstructionForPlan, planSchema);
};

export const applyPattern = async (prompt: string): Promise<PatternResult> => {
  return callGemini(prompt, systemInstructionForPattern, patternSchema);
};

export const performSubstrateAnalysis = async (prompt: string): Promise<SubstrateAnalysisReport> => {
  return callGemini(prompt, systemInstructionForSubstrate, substrateAnalysisSchema);
};

export const compareDrafts = async(prompt: string): Promise<DraftComparisonReport> => {
    return callGemini(prompt, systemInstructionForDraftComparison, draftComparisonSchema);
}

export const runLegislativeAgent = async (
  prompt: string,
  onChunk: (textChunk: string) => void
): Promise<WebSource[]> => {
  if (!ai) {
    throw new Error("Gemini AI Client ยังไม่ได้เริ่มต้น จำเป็นต้องใช้ API Key");
  }
  try {
    const fullPrompt = `The user wants a response in Thai. Here is their request: ${prompt}`;
    
    const result = await ai.models.generateContentStream({
       model: "gemini-2.5-flash",
       contents: fullPrompt,
       config: {
         systemInstruction: systemInstructionForAgent,
         tools: [{googleSearch: {}}],
       },
    });

    let finalResponse: GenerateContentResponse | undefined;

    for await (const chunk of result) {
      const chunkText = chunk.text;
      if (chunkText) {
        onChunk(chunkText);
      }
      finalResponse = chunk;
    }
    
    const rawSources = finalResponse?.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources: WebSource[] = rawSources.map(chunk => chunk.web).filter((source): source is WebSource => source !== undefined);
    
    return sources;

  } catch(error: any) {
    console.error("Error calling Legislative Agent:", error);
    const errorStr = JSON.stringify(error);
    if (errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED')) {
        throw new Error("คุณใช้โควต้าเกินขีดจำกัดแล้ว กรุณาตรวจสอบแผนและการเรียกเก็บเงินของคุณ (Rate limit exceeded).");
    }
    if (errorStr.includes('API key not valid')) {
        throw new Error("API Key ที่ให้ไว้ไม่ถูกต้อง กรุณาตรวจสอบคีย์ของคุณ");
    }
    throw new Error("เกิดข้อผิดพลาด API ขณะเรียกใช้ Legislative Agent กรุณาตรวจสอบคอนโซล");
  }
}

export const runDeeperSearch = async (prompt: string): Promise<AgentReport> => {
    if (!ai) {
        throw new Error("Gemini AI Client ยังไม่ได้เริ่มต้น จำเป็นต้องใช้ API Key");
    }
    let fullReportText = '';
    const onChunk = (textChunk: string) => {
        fullReportText += textChunk;
    };

    const sources = await runLegislativeAgent(prompt, onChunk);

    if (fullReportText.trim() === '') {
        fullReportText = 'การสืบค้นเชิงลึกไม่พบรายงานที่เป็นข้อความ แต่อาจมีแหล่งข้อมูลให้ตรวจสอบ';
    }

    return {
        report: fullReportText,
        sources: sources,
    };
};

export const generatePolicyIntelligenceBrief = async (prompt: string, language: 'en' | 'th'): Promise<PolicyIntelligenceBrief> => {
   if (!ai) {
    throw new Error("Gemini AI Client ยังไม่ได้เริ่มต้น จำเป็นต้องใช้ API Key");
   }
   try {
    // --- STEP 1: Perform Web Research ---
    const researchPrompt = `Please conduct web research on the following topic and provide a detailed report. The final report must be in ${language === 'th' ? 'Thai' : 'English'}. The report should be a factual summary of your findings. Topic: ${prompt}`;
    
    const researchResult = await ai.models.generateContent({
       model: "gemini-2.5-flash",
       contents: researchPrompt,
       config: {
         systemInstruction: systemInstructionForAgent, // Reuse the agent's instruction for focused research
         tools: [{googleSearch: {}}],
       },
    });

    const researchReportText = researchResult.text;
    const rawSources = researchResult.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources: WebSource[] = rawSources.map(chunk => chunk.web).filter((source): source is WebSource => source !== undefined);
    
    const legislativeResearch: AgentReport = {
        report: researchReportText || "The AI agent did not produce a text report from its research.",
        sources: sources,
    };

    // --- STEP 2: Generate Structured Analysis using Research ---
    const analysisPrompt = `
      Based on the original user request and the following pre-compiled research brief, generate the full Policy Intelligence Brief.

      Original user request: "${prompt}"
      ---
      Pre-compiled research brief to use for your analysis:
      "${researchReportText}"
      ---
      Now, generate the full structured JSON report.
    `;
    
    const systemInstruction = getSystemInstructionForPolicyIntelligence(language);
    
    const analysisResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: analysisPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: policyIntelligenceBriefSchema,
      },
    });

    const text = analysisResponse.text.trim();
    if (!text.startsWith('{') && !text.startsWith('[')) {
        throw new SyntaxError("Response was not a valid JSON format.");
    }
    const analysisPart: PolicyIntelligenceBriefAnalysisPart = JSON.parse(text); 

    // --- STEP 3: Combine and Return ---
    const finalReport: PolicyIntelligenceBrief = {
        ...analysisPart,
        legislativeResearch,
    };

    return finalReport;

  } catch (error: any) {
    console.error("Error calling or parsing Gemini API for policy intelligence brief:", error);
    if (error instanceof SyntaxError) {
       throw new Error("ไม่สามารถแยกวิเคราะห์บทสรุปข่าวกรองนโยบายจาก AI ได้ การตอบสนองไม่ใช่รูปแบบ JSON ที่ถูกต้อง");
    }
    const errorStr = JSON.stringify(error);
    if (errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED')) {
        throw new Error("คุณใช้โควต้าเกินขีดจำกัดแล้ว กรุณาตรวจสอบแผนและการเรียกเก็บเงินของคุณ (Rate limit exceeded).");
    }
    if (errorStr.includes('API key not valid')) {
        throw new Error("API Key ที่ให้ไว้ไม่ถูกต้อง กรุณาตรวจสอบคีย์ของคุณ");
    }
    throw new Error("เกิดข้อผิดพลาด API ขณะสร้างบทสรุปข่าวกรองนโยบาย กรุณาตรวจสอบคอนโซล");
  }
}

export const generateCyberIntelligenceDossier = async (personName: string): Promise<CyberIntelligenceDossier> => {
    if (!ai) {
      throw new Error("Gemini AI Client ยังไม่ได้เริ่มต้น จำเป็นต้องใช้ API Key");
    }
    try {
        const prompt = `Please generate a complete Cyber Intelligence Dossier in Thai for the following individual: "${personName}". Use Google Search extensively to gather all required information.`;

        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: systemInstructionForDossier,
                responseMimeType: "application/json",
                responseSchema: dossierSchema,
                tools: [{ googleSearch: {} }],
            },
        });

        const text = result.text.trim();
        if (!text.startsWith('{')) {
            throw new SyntaxError("Dossier response was not a valid JSON format.");
        }
        
        const dossierData = JSON.parse(text);

        const rawSources = result.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
        const sources: WebSource[] = rawSources.map(chunk => chunk.web).filter((source): source is WebSource => source !== undefined);
        
        // Combine parsed data with sources
        const finalDossier: CyberIntelligenceDossier = {
            ...dossierData,
            sources: sources
        };
        
        return finalDossier;

    } catch (error: any) {
        console.error("Error generating Cyber Intelligence Dossier:", error);
        if (error instanceof SyntaxError) {
           throw new Error("ไม่สามารถแยกวิเคราะห์แฟ้มข้อมูลจาก AI ได้ การตอบสนองไม่ใช่รูปแบบ JSON ที่ถูกต้อง");
        }
        const errorStr = JSON.stringify(error);
        if (errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED')) {
            throw new Error("คุณใช้โควต้าเกินขีดจำกัดแล้ว กรุณาตรวจสอบแผนและการเรียกเก็บเงินของคุณ (Rate limit exceeded).");
        }
        if (errorStr.includes('API key not valid')) {
            throw new Error("API Key ที่ให้ไว้ไม่ถูกต้อง กรุณาตรวจสอบคีย์ของคุณ");
        }
        throw new Error("เกิดข้อผิดพลาด API ขณะสร้างแฟ้มข้อมูล กรุณาตรวจสอบคอนโซล");
    }
};

export const generateIntelligenceBriefing = async (topic: string): Promise<IntelligenceBriefing> => {
    if (!ai) {
      throw new Error("Gemini AI Client ยังไม่ได้เริ่มต้น จำเป็นต้องใช้ API Key");
    }
    try {
        // --- STEP 1: Perform Web Research ---
        const researchPrompt = `Please conduct web research on the following topic and provide a detailed report in Thai. This report will be used to generate a strategic intelligence briefing. Focus on finding facts, figures, stakeholder opinions, existing legislation, and media narratives. Topic: ${topic}`;
        
        const researchResult = await ai.models.generateContent({
           model: "gemini-2.5-flash",
           contents: researchPrompt,
           config: {
             systemInstruction: systemInstructionForAgent, // Reuse agent instruction for research
             tools: [{googleSearch: {}}],
           },
        });

        const researchReportText = researchResult.text;
        const rawSources = researchResult.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
        const sources: WebSource[] = rawSources.map(chunk => chunk.web).filter((source): source is WebSource => source !== undefined);
        
        const agentReport: AgentReport = {
            report: researchReportText || "The AI agent did not produce a text report from its research.",
            sources: sources,
        };

        // --- STEP 2: Generate Structured Briefing using Research ---
        const analysisPrompt = `
          Based on the original user request and the following pre-compiled research brief, generate a full, strategic Intelligence Briefing in Thai. You must adhere to the "KingmakerAgent" AI persona and follow all instructions.

          Original user request: "${topic}"
          ---
          Pre-compiled research brief to use for your analysis:
          "${researchReportText}"
          ---
          Now, generate the full structured JSON report. Do NOT perform any new web searches.
        `;
        
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: analysisPrompt,
            config: {
                systemInstruction: systemInstructionForBriefing,
                responseMimeType: "application/json",
                responseSchema: intelligenceBriefingSchema,
                // NO tools property here
            },
        });

        const text = result.text.trim();
        if (!text.startsWith('{')) {
            throw new SyntaxError("Briefing response was not a valid JSON format.");
        }
        
        const briefingData = JSON.parse(text);

        // --- STEP 3: Combine and Return ---
        const finalBriefing: IntelligenceBriefing = {
            ...briefingData,
            sources: sources, // Add sources to the top-level for direct access
            agentReport: agentReport
        };
        
        return finalBriefing;

    } catch (error: any) {
        console.error("Error generating Intelligence Briefing:", error);
        if (error instanceof SyntaxError) {
           throw new Error("ไม่สามารถแยกวิเคราะห์บทสรุปจาก AI ได้ การตอบสนองไม่ใช่รูปแบบ JSON ที่ถูกต้อง");
        }
        const errorStr = JSON.stringify(error);
        if (errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED')) {
            throw new Error("คุณใช้โควต้าเกินขีดจำกัดแล้ว กรุณาตรวจสอบแผนและการเรียกเก็บเงินของคุณ (Rate limit exceeded).");
        }
        if (errorStr.includes('API key not valid')) {
            throw new Error("API Key ที่ให้ไว้ไม่ถูกต้อง กรุณาตรวจสอบคีย์ของคุณ");
        }
        throw new Error("เกิดข้อผิดพลาด API ขณะสร้างบทสรุปข่าวกรอง กรุณาตรวจสอบคอนโซล");
    }
};

/**
 * MOCK FUNCTION: Simulates generating a procurement analysis report.
 * In a real application, this would call the Gemini API with a specific schema.
 * For now, it returns a pre-defined report from the seeded data.
 */
export const generateProcurementAnalysis = async (topic: string): Promise<ProcurementAnalysisReport> => {
    console.log(`Simulating procurement analysis for: ${topic}`);
    return new Promise(resolve => {
        setTimeout(() => {
            const procurementReport = initialReports.find(r => r.id === 'bma-procurement-report-20240515');
            if (procurementReport && procurementReport.result.type === 'procurement') {
                resolve(procurementReport.result.data);
            } else {
                // Fallback if the seeded report is not found
                resolve({
                    reportTitle: `Analysis for ${topic}`,
                    reportDate: new Date().toISOString(),
                    preparedFor: "คณะทำงานพรรคประชาชน",
                    executiveSummary: { title: "Executive Summary", overallFinding: "No data found, this is a mock report.", quantifiedWasteExample: "", systemicIssueRate: "", potentialAnnualSavings: ""},
                    methodology: { title: "Methodology", steps: []},
                    findingsComparisonTable: { title: "Findings", items: []},
                    callToAction: { title: "Call to Action", keyDemands: [], ourGoal: ""},
                    appendixMarketReferences: { title: "References", references: []},
                    disclaimer: "This is a mock report."
                });
            }
        }, 1200);
    });
};


export const getFurtherInvestigation = async (
    context: InvestigationContext,
    history: ChatMessage[],
    question: string
) => {
    if (!ai) {
      throw new Error("Gemini AI Client ยังไม่ได้เริ่มต้น จำเป็นต้องใช้ API Key");
    }
    const systemInstruction = `You are an expert AI assistant providing follow-up analysis. The user is asking a question about a report you have already generated. Use the provided report context to answer the user's question as accurately as possible. If the answer is not in the report, state that the information is not available in the provided context. Keep your answers concise and directly related to the question. The entire conversation must be in Thai.`;

    const fullContext = `
        ### REPORT CONTEXT (DO NOT REPEAT THIS) ###
        ${JSON.stringify(context)}
        ### END REPORT CONTEXT ###
    `;
    
    // Construct chat history for the model
    const contents = history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
    }));
    
    // Add the new question
    contents.push({ role: 'user', parts: [{ text: question }]});

    return ai.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents,
        config: {
            systemInstruction: `${systemInstruction}\n\n${fullContext}`,
        },
    });
};

const infographicSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "A catchy title for the infographic." },
        keyPoints: {
            type: Type.ARRAY,
            description: "Three to five key, impactful data points or takeaways from the report.",
            items: {
                type: Type.OBJECT,
                properties: {
                    icon: { type: Type.STRING, description: "An icon name from a library like Font Awesome or a simple descriptive keyword (e.g., 'economy', 'health', 'law', 'people')." },
                    text: { type: Type.STRING, description: "The descriptive label for the data point." },
                    value: { type: Type.STRING, description: "The data point itself (e.g., '75%', '฿50B', '3 new laws')." }
                },
                required: ["icon", "text", "value"]
            }
        },
        mainVisual: {
            type: Type.OBJECT,
            description: "The central visual element of the infographic.",
            properties: {
                type: { type: Type.STRING, enum: ['bar_chart', 'timeline', 'map', 'list'], description: "The type of visual to create." },
                data: {
                    type: Type.OBJECT,
                    description: "Data for the visual. For bar_chart: { labels: string[], values: number[] }. For timeline: { events: { date: string, text: string }[] }. For list: { items: string[] }.",
                    properties: {
                        labels: { 
                            type: Type.ARRAY, 
                            items: { type: Type.STRING },
                            description: "Labels for a bar chart."
                        },
                        values: { 
                            type: Type.ARRAY, 
                            items: { type: Type.NUMBER },
                            description: "Values for a bar chart."
                        },
                        events: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    date: { type: Type.STRING },
                                    text: { type: Type.STRING }
                                },
                                required: ['date', 'text']
                            },
                            description: "Events for a timeline."
                        },
                        items: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "Items for a list."
                        }
                    }
                },
                caption: { type: Type.STRING, description: "A brief caption explaining the main visual." }
            },
            required: ["type", "data", "caption"]
        },
        conclusion: { type: Type.STRING, description: "A concluding sentence or call to action." }
    },
    required: ["title", "keyPoints", "mainVisual", "conclusion"]
};

export const generateInfographicData = async (
    report: IntelligenceBriefing,
    onStatusUpdate: (status: string) => void
): Promise<InfographicData> => {
    onStatusUpdate("กำลังวิเคราะห์รายงานเพื่อหาข้อมูลสำคัญ...");
    const prompt = `Based on the following intelligence report, generate the data for a compelling infographic. Extract the most important statistics and concepts and structure them according to the provided JSON schema. The infographic should be easy to understand for a general audience.

    Report to analyze:
    ${JSON.stringify({
        topic: report.topic,
        executiveSummary: report.executiveSummary,
        policyCredibilityScore: report.policyCredibilityScore,
        publicDebateLandscape: report.publicDebateLandscape,
        stakeholders: report.stakeholders.map(s => s.name),
        antiMonopolyAnalysis: report.antiMonopolyAnalysis.shameReport
    })}
    `;
    onStatusUpdate("กำลังสร้างโครงสร้างอินโฟกราฟิกด้วย Gemini...");
    return callGemini(prompt, "You are an AI data visualizer. Your task is to transform complex reports into simple, structured data for infographics. Follow the JSON schema precisely.", infographicSchema);
};

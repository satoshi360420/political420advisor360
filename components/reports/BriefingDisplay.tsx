import React from 'react';
import type { IntelligenceBriefing, PolicyCredibilityScore, EnhancedStakeholder, InternalStrategy, InDepthClauseAnalysis, AntiMonopolyAnalysis, LegislativeTimelineEvent, CrossReferenceAnalysis, AnalysisResult, RiskImpactAnalysis } from '../../types';
import { 
    generateMarkdownForCredibilityScore,
    generateMarkdownForInternalStrategy,
    generateMarkdownForStakeholders,
    generateMarkdownForAntiMonopolyAnalysis,
    generateMarkdownForInDepthClauseAnalysis
} from '../../utils/exportUtils';
import AgentReportDisplay from './AgentReportDisplay';
import Section from '../Section';

// Helper function to initiate markdown download
const downloadMarkdown = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

const LegislativeTimelineDisplay: React.FC<{ timeline: LegislativeTimelineEvent[]; }> = ({ timeline }) => {
    if (!timeline || timeline.length === 0) return null;
    return (
        <div className="relative pl-5 border-l-2 border-zinc-700 space-y-8">
            {timeline.map((item, index) => (
                <div key={index} className="relative">
                    <div className="absolute -left-[1.30rem] top-1.5 h-4 w-4 bg-[#F58220] rounded-full border-4 border-[#2a2f34]"></div>
                    <p className="font-mono text-sm text-orange-300">{item.date}</p>
                    <h4 className="font-semibold text-white mt-1">{item.event}</h4>
                    <p className="text-sm text-gray-400 mt-1">{item.significance}</p>
                </div>
            ))}
        </div>
    );
};

const CrossReferenceAnalysisDisplay: React.FC<{ analysis: CrossReferenceAnalysis; }> = ({ analysis }) => {
     if (!analysis) return null;
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-zinc-800/50 p-4 rounded-lg">
                <h4 className="font-bold text-green-300 mb-3 flex items-center gap-2">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    การเชื่อมโยง
                </h4>
                <div className="space-y-3">
                    {analysis.connections.map((item, index) => (
                        <div key={index}>
                            <p className="text-xs text-gray-400 font-semibold">{item.sourceSection} → {item.targetSection}</p>
                            <p className="text-sm text-gray-300 border-l-2 border-green-500/50 pl-2 mt-1">{item.analysis}</p>
                        </div>
                    ))}
                </div>
            </div>
             <div className="bg-zinc-800/50 p-4 rounded-lg">
                <h4 className="font-bold text-red-300 mb-3 flex items-center gap-2">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                       <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                     </svg>
                    ข้อขัดแย้ง
                </h4>
                 <div className="space-y-3">
                    {analysis.contradictions.map((item, index) => (
                         <div key={index}>
                           <p className="text-xs text-gray-400">"{item.statementA}" <strong className="text-red-400">vs.</strong> "{item.statementB}"</p>
                           <p className="text-sm text-gray-300 border-l-2 border-red-500/50 pl-2 mt-1">{item.analysis}</p>
                        </div>
                    ))}
                 </div>
            </div>
        </div>
    );
};

const stanceMap: { [key: string]: string } = {
    Pro: 'สนับสนุน',
    Con: 'คัดค้าน',
    Neutral: 'เป็นกลาง',
    Mixed: 'ผสมผสาน',
};

const mediaStanceMap: { [key: string]: string } = {
    Supportive: 'สนับสนุน',
    Critical: 'วิพากษ์วิจารณ์',
    Neutral: 'เป็นกลาง',
    Mixed: 'ผสมผสาน',
};

const audienceMap: { [key: string]: string } = {
    'Press': 'สื่อมวลชน',
    'Parliament Floor': 'รัฐสภา',
    'Community Organizers': 'ผู้จัดงานในชุมชน',
    'Social Media Influencers': 'ผู้มีอิทธิพลบนโซเชียลมีเดีย'
};

const riskImpactTitleMap: { [key: string]: string } = {
    publicHealth: "สาธารณสุข",
    economic: "เศรษฐกิจ",
    socialCohesion: "ความสมานฉันท์ทางสังคม",
    geopolitical: "ภูมิรัฐศาสตร์",
    regionalStability: "เสถียรภาพระดับภูมิภาค"
};


const PolicyCredibilityScoreDisplay: React.FC<{score: PolicyCredibilityScore}> = ({score}) => {
    const scoreColor = score.overallScore >= 70 ? 'text-green-400' : score.overallScore >= 40 ? 'text-yellow-400' : 'text-red-400';
    return (
        <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0 text-center p-4 bg-zinc-800/50 rounded-lg">
                <p className="text-sm text-gray-400">คะแนนโดยรวม</p>
                <p className={`text-6xl font-bold ${scoreColor}`}>{score.overallScore}</p>
                <p className="text-xs text-gray-500">/ 100</p>
            </div>
            <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-4">
                {score.components.map(c => (
                     <div key={c.name} className="bg-zinc-800 p-3 rounded-lg">
                        <div className="flex justify-between items-center">
                            <p className="text-sm font-semibold text-gray-300">{c.name}</p>
                            <p className="text-lg font-bold text-orange-300">{c.score}<span className="text-xs">/100</span></p>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{c.rationale}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

const InternalStrategyDisplay: React.FC<{strategy: InternalStrategy}> = ({strategy}) => (
    <div className="space-y-6">
        <div>
            <h3 className="text-lg font-semibold text-white mb-2">มุมมองการเล่าเรื่องเชิงกลยุทธ์</h3>
            <div className="space-y-3">
                {strategy.strategicNarrativeAngles.map((angle, i) => (
                    <div key={i} className="p-3 bg-zinc-800 rounded-lg">
                        <p className="font-semibold text-orange-300">{angle.angle}</p>
                        <p className="text-sm text-gray-400 mt-1">{angle.rationale}</p>
                    </div>
                ))}
            </div>
        </div>
        <div>
            <h3 className="text-lg font-semibold text-white mb-2">ประเด็นพูดคุยสำหรับกลุ่มเป้าหมาย</h3>
             <div className="space-y-3">
                {strategy.talkingPoints.map((tp, i) => (
                    <div key={i} className="p-3 bg-zinc-800 rounded-lg">
                        <p className="font-semibold text-gray-300">สำหรับ: {audienceMap[tp.audience] || tp.audience}</p>
                        <ul className="list-disc list-outside pl-5 mt-2 space-y-1 text-sm">
                            {tp.points.map((p, pi) => <li key={pi}>{p.point}</li>)}
                        </ul>
                    </div>
                ))}
             </div>
        </div>
         <div>
            <h3 className="text-lg font-semibold text-white mb-2">การเตรียมประเด็นโต้แย้ง</h3>
             <div className="space-y-3">
                 {strategy.rebuttals.map((r, i) => (
                     <div key={i} className="p-3 bg-zinc-800 rounded-lg">
                        <p className="text-sm"><span className="font-semibold text-red-300/80">ถ้าเขาพูดว่า:</span> "{r.opposingArgument}"</p>
                        <p className="text-sm mt-2"><span className="font-semibold text-green-300/80">เราจะตอบว่า:</span> "{r.suggestedRebuttal}"</p>
                    </div>
                 ))}
             </div>
        </div>
    </div>
);

const StakeholderCard: React.FC<{ stakeholder: EnhancedStakeholder }> = ({ stakeholder: s }) => {
    const stanceStyles: { [key: string]: string } = {
        Pro: 'bg-green-500/20 text-green-300',
        Con: 'bg-red-500/20 text-red-300',
        Neutral: 'bg-gray-500/20 text-gray-300',
        Mixed: 'bg-yellow-500/20 text-yellow-300',
    };
    const stanceStyle = stanceStyles[s.stance] || stanceStyles['Neutral'];

    return (
    <div className="p-4 bg-zinc-800 rounded-lg flex flex-col shadow-md h-full">
        <div className="flex justify-between items-start mb-2">
            <div>
                <h4 className="font-bold text-white">{s.name}</h4>
                <p className="text-xs text-gray-400">({s.category} / อิทธิพล: {s.influenceLevel})</p>
            </div>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full self-start ${stanceStyle}`}>{stanceMap[s.stance] || s.stance}</span>
        </div>
        <p className="mt-2 text-sm flex-grow text-gray-300">{s.summary}</p>
        
        {s.politicalConnections && s.politicalConnections.length > 0 && (
            <div className="mt-3 pt-3 border-t border-zinc-700/50">
                <h5 className="text-sm font-semibold text-gray-400 mb-2">ความเชื่อมโยงทางการเมือง</h5>
                <ul className="text-xs text-gray-500 space-y-1">
                    {s.politicalConnections.map((pc, i) => (
                        <li key={i}><strong>{pc.person}:</strong> {pc.connection} (แหล่งข้อมูล: {pc.source})</li>
                    ))}
                </ul>
            </div>
        )}

        {s.financials && (
            <div className="mt-3 pt-3 border-t border-zinc-700/50">
                <h5 className="text-sm font-semibold text-gray-400 mb-2">ข้อมูลทางการเงิน (จำลอง)</h5>
                {s.financials.redFlags && s.financials.redFlags.length > 0 &&
                    <div className="mb-2 p-2 bg-red-900/40 rounded-md">
                        <p className="text-sm text-red-300 font-bold flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            สัญญาณอันตราย:
                        </p>
                        <ul className="text-xs text-red-300/90 list-disc list-outside pl-5 mt-1">
                          {s.financials.redFlags.map((flag, i) => <li key={i}>{flag}</li>)}
                        </ul>
                    </div>
                }
                {s.financials.performance &&
                    <div className="text-xs text-gray-500 space-y-0.5">
                        {s.financials.performance.map((p, i) => (
                            <p key={i}><strong>{p.year}:</strong> รายได้: {p.revenue} | กำไรสุทธิ: {p.netProfit}</p>
                        ))}
                    </div>
                }
            </div>
        )}
    </div>
    );
};

const InDepthClauseAnalysisDisplay: React.FC<{ analysis: InDepthClauseAnalysis }> = ({ analysis }) => (
    <div className="space-y-4">
        <p className="text-sm italic text-gray-400">{analysis.introduction}</p>
        {analysis.sections.map((section, index) => (
            <div key={index} className="p-4 bg-zinc-800 rounded-lg border-l-4 border-orange-500/50">
                <h4 className="text-lg font-semibold text-white">{section.sectionTitle}</h4>
                <p className="mt-2 text-sm text-gray-300"><strong className="text-gray-200">การวิเคราะห์ปัญหา:</strong> {section.problemAnalysis}</p>
                {section.clauseBreakdown && (
                    <div className="mt-3">
                        <h5 className="text-sm font-semibold text-gray-200">การแจกแจงรายมาตรา:</h5>
                        <ul className="list-disc list-outside pl-5 mt-1 space-y-1 text-sm text-gray-400">
                            {section.clauseBreakdown.map((c, i) => <li key={i}><strong>{c.identifier}:</strong> {c.analysis}</li>)}
                        </ul>
                    </div>
                )}
                {section.impactAnalysis && <p className="mt-3 text-sm text-gray-300"><strong className="text-gray-200">ผลกระทบที่อาจเกิดขึ้น:</strong> {section.impactAnalysis}</p>}
            </div>
        ))}
    </div>
);

const AntiMonopolyAnalysisDisplay: React.FC<{ analysis: AntiMonopolyAnalysis }> = ({ analysis }) => (
    <div className="space-y-4">
        {analysis.shameReport?.length > 0 && (
            <div>
                <h3 className="text-lg font-semibold text-red-300 mb-2">รายงานเปิดโปง (Shame Report)</h3>
                <ul className="list-disc list-outside pl-5 space-y-1 text-sm text-red-300/90">
                    {analysis.shameReport.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
            </div>
        )}
        {analysis.barriersToEntry?.length > 0 && (
            <div>
                <h3 className="text-lg font-semibold text-white mb-2">อุปสรรคในการเข้าสู่ตลาด</h3>
                <div className="space-y-2">
                    {analysis.barriersToEntry.map((item, i) => (
                        <p key={i} className="text-sm"><strong>มาตรา {item.clause}:</strong> {item.analysis}</p>
                    ))}
                </div>
            </div>
        )}
        {analysis.conflictsOfInterest?.length > 0 && (
             <div>
                <h3 className="text-lg font-semibold text-white mb-2">ผลประโยชน์ทับซ้อน</h3>
                 <div className="space-y-2">
                    {analysis.conflictsOfInterest.map((item, i) => (
                        <div key={i} className="p-3 bg-zinc-800 rounded-lg text-sm">
                            <p><strong>บุคคล:</strong> {item.person} ({item.role})</p>
                            <p><strong>ผู้รับผลประโยชน์:</strong> {item.beneficiaryCompany}</p>
                            <p className="mt-1 border-l-2 border-orange-500/50 pl-2"><strong>การวิเคราะห์:</strong> {item.analysisOfConflict}</p>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
);

interface BriefingDisplayProps {
    report: IntelligenceBriefing;
    topic: string;
    isStandaloneView?: boolean;
    addReportToKnowledgeBase?: (result: AnalysisResult, prompt: string) => void;
}

const BriefingDisplay: React.FC<BriefingDisplayProps> = ({ report, topic, isStandaloneView = false, addReportToKnowledgeBase }) => {
    
    const mainHeader = (
         <div className="bg-[#2a2f34] rounded-xl shadow-lg p-6 sm:p-8">
            <h1 className="text-3xl font-bold text-[#F58220] mb-2">{report.topic}</h1>
            <h2 className="text-xl font-semibold text-gray-200 mb-4">บทสรุปสำหรับผู้บริหาร</h2>
            <p className="text-base leading-relaxed text-gray-300 whitespace-pre-wrap font-['Kanit']">{report.executiveSummary}</p>
        </div>
    );
    
    return (
        <div className={`mt-4 space-y-6 ${isStandaloneView ? '' : 'p-4 sm:p-6'}`}>
            {!isStandaloneView && mainHeader}
            
            {report.historicalContext && (
                <Section title="บริบททางประวัติศาสตร์">
                    <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{report.historicalContext}</p>
                </Section>
            )}

            {report.legislativeContext && (
                <Section title="บริบททางกฎหมาย">
                    <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{report.legislativeContext}</p>
                </Section>
            )}

            <Section title="คะแนนความน่าเชื่อถือนโยบาย" onExport={() => downloadMarkdown(`credibility_score_${report.topic.slice(0,20)}.md`, generateMarkdownForCredibilityScore(report.policyCredibilityScore))}>
                <PolicyCredibilityScoreDisplay score={report.policyCredibilityScore} />
            </Section>

            <Section title="การวิเคราะห์ความเสี่ยงและผลกระทบ">
                <div className="space-y-3">
                {Object.entries(report.riskImpactAnalysis).map(([key, value]) => (
                    value && <div key={key}>
                        <h4 className="font-semibold text-gray-100">{riskImpactTitleMap[key] || key}</h4>
                        <p className="text-sm text-gray-400 mt-1">{value}</p>
                    </div>
                ))}
                </div>
            </Section>

            <Section title="กลยุทธ์ภายในและการสื่อสาร" onExport={() => downloadMarkdown(`internal_strategy_${report.topic.slice(0,20)}.md`, generateMarkdownForInternalStrategy(report.internalStrategy))}>
                <InternalStrategyDisplay strategy={report.internalStrategy} />
            </Section>

            <Section title="การวิเคราะห์ผู้มีส่วนได้ส่วนเสีย" onExport={() => downloadMarkdown(`stakeholders_${report.topic.slice(0,20)}.md`, generateMarkdownForStakeholders(report.stakeholders))}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {report.stakeholders.map((s, i) => <StakeholderCard key={i} stakeholder={s} />)}
                </div>
            </Section>
            
            <Section title="ภูมิทัศน์การถกเถียงสาธารณะ">
                 <div className="p-4 bg-zinc-800 rounded-lg flex gap-4">
                    <div>
                        <h4 className="font-bold text-lg text-white">{report.publicDebateLandscape.hashtag}</h4>
                        <div className="text-sm text-gray-400 mt-2">
                            <p><span className="font-semibold text-green-400">สนับสนุน:</span> {report.publicDebateLandscape.proPercent}%</p>
                            <p><span className="font-semibold text-red-400">คัดค้าน:</span> {report.publicDebateLandscape.antiPercent}%</p>
                            <p><span className="font-semibold text-gray-400">เป็นกลาง:</span> {report.publicDebateLandscape.neutralPercent}%</p>
                        </div>
                        <div className="mt-3">
                            <h5 className="text-sm font-semibold text-gray-200 mb-1">ข้อกังวลที่พบบ่อย:</h5>
                            <div className="flex flex-wrap gap-1.5">
                                {report.publicDebateLandscape.mostCitedConcerns.map((c, i) => <span key={i} className="text-xs bg-zinc-700 text-gray-300 px-2 py-1 rounded-full">{c}</span>)}
                            </div>
                        </div>
                    </div>
                </div>
            </Section>
            
            {report.partyDraftComparison && report.partyDraftComparison.length > 0 && (
                <Section title="การเปรียบเทียบร่างกฎหมายระหว่างพรรค">
                     <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-zinc-800/50">
                                <tr>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">พรรค</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">จุดยืน</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">มาตราที่น่าสนใจ / ความเสี่ยง</th>
                                </tr>
                            </thead>
                            <tbody className="bg-[#2a2f34] divide-y divide-gray-700">
                                {report.partyDraftComparison.map((stance, index) => (
                                    <tr key={index}>
                                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">{stance.party}</td>
                                        <td className="px-4 py-4 whitespace-pre-wrap text-sm text-gray-300">{stance.position}</td>
                                        <td className="px-4 py-4 whitespace-pre-wrap text-sm text-gray-300">{stance.notableClause} <br/><em className="text-xs text-gray-400">({stance.riskPositioning})</em></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Section>
            )}

            {report.inDepthClauseAnalysis && (
                <Section title="เจาะลึกรายมาตรา: ช่องโหว่และความเสี่ยง" onExport={() => downloadMarkdown(`clause_analysis_${report.topic.slice(0,20)}.md`, generateMarkdownForInDepthClauseAnalysis(report.inDepthClauseAnalysis))}>
                    <InDepthClauseAnalysisDisplay analysis={report.inDepthClauseAnalysis} />
                </Section>
            )}

            {report.antiMonopolyAnalysis && (
                <Section title="การวิเคราะห์การต่อต้านการผูกขาด" onExport={() => downloadMarkdown(`antimonopoly_analysis_${report.topic.slice(0,20)}.md`, generateMarkdownForAntiMonopolyAnalysis(report.antiMonopolyAnalysis))}>
                    <AntiMonopolyAnalysisDisplay analysis={report.antiMonopolyAnalysis} />
                </Section>
            )}

            {report.comparativeAnalysis && report.comparativeAnalysis.length > 0 && (
                <Section title="การวิเคราะห์เปรียบเทียบ: กรณีศึกษาจากต่างประเทศ">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {report.comparativeAnalysis.map((study, index) => (
                            <div key={index} className="p-4 bg-zinc-800 rounded-lg">
                                <h4 className="font-semibold text-white">{study.country}</h4>
                                {study.policyName && <p className="text-xs text-gray-400 mb-2">{study.policyName}</p>}
                                <p className="mt-2 text-sm text-gray-400 whitespace-pre-wrap">{study.summary}</p>
                                {study.source && <a href={study.source} target="_blank" rel="noopener noreferrer" className="text-xs text-orange-400 hover:underline mt-2 inline-block">แหล่งข้อมูล</a>}
                            </div>
                        ))}
                    </div>
                </Section>
            )}

            {report.mediaNarrativeAnalysis && report.mediaNarrativeAnalysis.length > 0 && (
                 <Section title="การวิเคราะห์เรื่องเล่าจากสื่อ">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {report.mediaNarrativeAnalysis.map((item, index) => (
                            <div key={index} className="p-3 bg-zinc-800 rounded-lg">
                                <h4 className="font-semibold text-white">{item.outlet} <span className="text-sm font-normal text-gray-400">({mediaStanceMap[item.stance] || item.stance})</span></h4>
                                <p className="text-sm text-gray-300 mt-1"><strong>กรอบเรื่องเล่า:</strong> {item.narrativeFrame}</p>
                                <blockquote className="mt-2 border-l-2 border-orange-500/50 pl-2 text-sm italic text-gray-400">"{item.keyQuote}"</blockquote>
                            </div>
                        ))}
                     </div>
                 </Section>
            )}

            <Section title="เส้นเวลาทางนิติบัญญัติ">
                <LegislativeTimelineDisplay timeline={report.legislativeTimeline} />
            </Section>

            <Section title="การวิเคราะห์อ้างอิงโยงและข้อขัดแย้ง">
                <CrossReferenceAnalysisDisplay analysis={report.crossReferenceAnalysis} />
            </Section>
            
            <Section title="รายงานการวิจัยจาก Agent">
                <AgentReportDisplay report={report.agentReport} />
            </Section>

        </div>
    );
};

export default BriefingDisplay;
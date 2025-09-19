import React, { useState } from 'react';
import type { PolicyIntelligenceBrief, PartyStance, Argument, EnhancedStakeholder, AnalysisResult } from '../../types';
import AgentReportDisplay from './AgentReportDisplay';
import XIcon from '../icons/XIcon';
import Section from '../Section';
import FurtherInvestigation from '../FurtherInvestigation';

const IdBadge: React.FC<{ id: string }> = ({ id }) => (
  <span className="inline-block bg-gray-600 text-gray-200 text-xs font-mono px-2 py-1 rounded-md mr-2 align-middle">{id}</span>
);

const stanceMap: { [key: string]: string } = {
    Pro: 'สนับสนุน',
    Con: 'คัดค้าน',
    Neutral: 'เป็นกลาง',
    Mixed: 'ผสมผสาน',
};

const ArgumentCard: React.FC<{ argument: Argument }> = ({ argument }) => (
    <div className="p-4 bg-zinc-800 rounded-lg">
        <h4 className="font-semibold text-white flex items-center"><IdBadge id={argument.id} /> {argument.title}</h4>
        <p className="text-sm text-orange-300/80 mt-1 mb-3">กรอบ: {argument.frame}</p>
        <div className="space-y-3 border-l-2 border-gray-600 pl-4">
            <h5 className="text-sm font-semibold text-gray-300">ข้อกล่าวอ้าง:</h5>
            {argument.claims.map(claim => (
                <div key={claim.id}>
                    <p className="text-gray-300 flex items-start">
                      <IdBadge id={claim.id} />
                      <span>{claim.statement}</span>
                    </p>
                </div>
            ))}
        </div>
    </div>
);

const PartyStanceTable: React.FC<{ stances: PartyStance[] }> = ({ stances }) => (
    <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-zinc-800/50">
                <tr>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">พรรค</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">ชื่อร่าง</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">จุดยืน</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">มาตราที่น่าสนใจ</th>
                </tr>
            </thead>
            <tbody className="bg-[#2a2f34] divide-y divide-gray-700">
                {stances.map((stance, index) => (
                    <tr key={index}>
                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">{stance.party}</td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">{stance.draftName}</td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">{stance.position}</td>
                        <td className="px-4 py-4 whitespace-pre-wrap text-sm text-gray-300">{stance.notableClause}</td>
                    </tr>
                ))}
            </tbody>
        </table>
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

interface ComprehensiveReportDisplayProps {
    report: PolicyIntelligenceBrief;
    topic: string;
    addReportToKnowledgeBase?: (result: AnalysisResult, prompt: string) => void;
}

const ComprehensiveReportDisplay: React.FC<ComprehensiveReportDisplayProps> = ({ report, topic, addReportToKnowledgeBase }) => {
  const [showInvestigation, setShowInvestigation] = useState(false);

  const proponents = report.stakeholders?.filter(s => s.stance === 'Pro') || [];
  const opponents = report.stakeholders?.filter(s => s.stance === 'Con') || [];
  const neutral = report.stakeholders?.filter(s => s.stance === 'Neutral' || s.stance === 'Mixed') || [];

  return (
    <div className="mt-8 space-y-6">
        <div className="bg-[#2a2f34] rounded-xl shadow-lg p-6 sm:p-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-[#F58220] mb-2">{report.title}</h1>
                    <h2 className="text-xl font-semibold text-gray-200 mb-4">บทสรุปสำหรับผู้บริหาร</h2>
                </div>
                <button
                    onClick={() => setShowInvestigation(!showInvestigation)}
                    className="flex items-center space-x-2 bg-orange-600/80 text-white px-3 py-1.5 rounded-lg hover:bg-orange-500/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2a2f34] focus:ring-orange-400"
                >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm font-medium">สืบค้นเพิ่มเติม</span>
                </button>
            </div>

            {showInvestigation && addReportToKnowledgeBase && <FurtherInvestigation context={report} topic={topic} addReportToKnowledgeBase={addReportToKnowledgeBase} />}

            <p className="text-base leading-relaxed text-gray-300 whitespace-pre-wrap font-['Kanit']">{report.executiveSummary}</p>
        </div>
        
        <Section title="การวิเคราะห์ข้อโต้แย้ง (Substrate Argument Graph)">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                    <h3 className="text-lg font-semibold text-green-400 mb-3">ข้อโต้แย้งฝ่ายสนับสนุน</h3>
                    <div className="space-y-4">
                        {report.argumentAnalysis.pro.map(arg => <ArgumentCard key={arg.id} argument={arg} />)}
                    </div>
                </div>
                 <div>
                    <h3 className="text-lg font-semibold text-red-400 mb-3">ข้อโต้แย้งฝ่ายคัดค้าน</h3>
                    <div className="space-y-4">
                        {report.argumentAnalysis.con.map(arg => <ArgumentCard key={arg.id} argument={arg} />)}
                    </div>
                </div>
            </div>
        </Section>

        <Section title="จุดยืนของพรรคและการเปรียบเทียบร่างกฎหมาย">
            <PartyStanceTable stances={report.partyStances} />
        </Section>
        
        <Section title="การวิเคราะห์ผู้มีส่วนได้ส่วนเสีย">
            <div className="space-y-8">
                {proponents.length > 0 && (
                    <div>
                        <h3 className="text-lg font-semibold text-green-400 mb-3">ผู้สนับสนุน</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {proponents.map((stakeholder, i) => <StakeholderCard key={i} stakeholder={stakeholder} />)}
                        </div>
                    </div>
                )}
                {opponents.length > 0 && (
                     <div>
                        <h3 className="text-lg font-semibold text-red-400 mb-3">ผู้คัดค้าน</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {opponents.map((stakeholder, i) => <StakeholderCard key={i} stakeholder={stakeholder} />)}
                        </div>
                    </div>
                )}
                {neutral.length > 0 && (
                     <div>
                        <h3 className="text-lg font-semibold text-gray-400 mb-3">เป็นกลาง / จุดยืนผสม</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {neutral.map((stakeholder, i) => <StakeholderCard key={i} stakeholder={stakeholder} />)}
                        </div>
                    </div>
                )}
                {(report.stakeholders?.length === 0 || !report.stakeholders) && (
                     <p className="text-gray-400">ไม่มีการวิเคราะห์ผู้มีส่วนได้ส่วนเสียโดยละเอียด</p>
                )}
            </div>
        </Section>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Section title="การกระจายตัวในระดับภูมิภาค">
                <p className="text-sm text-gray-400">{report.regionalDistribution.summary}</p>
            </Section>
            
            <Section title="การวิเคราะห์ความเสี่ยงและผลกระทบ">
                <div>
                    <h4 className="font-semibold text-gray-100">สาธารณสุข</h4>
                    <p className="text-sm text-gray-400 mt-1">{report.riskImpactAnalysis.publicHealth}</p>
                </div>
                 <div>
                    <h4 className="font-semibold text-gray-100">เศรษฐกิจ</h4>
                    <p className="text-sm text-gray-400 mt-1">{report.riskImpactAnalysis.economic}</p>
                </div>
                 <div>
                    <h4 className="font-semibold text-gray-100">ความสมานฉันท์ทางสังคม</h4>
                    <p className="text-sm text-gray-400 mt-1">{report.riskImpactAnalysis.socialCohesion}</p>
                </div>
            </Section>
        </div>

        {report.socialMediaSentiment?.length > 0 && (
            <Section title="ความรู้สึกบนโซเชียลมีเดีย">
                {report.socialMediaSentiment.map((sentiment, index) => (
                    <div key={index} className="p-4 bg-zinc-800 rounded-lg flex gap-4">
                        <div className="flex-shrink-0 text-sky-400"><XIcon className="w-8 h-8"/></div>
                        <div>
                            <h4 className="font-bold text-lg text-white">{sentiment.hashtag}</h4>
                            <div className="text-sm text-gray-400 mt-2">
                                <p><span className="font-semibold text-green-400">สนับสนุน:</span> {sentiment.proPercentage}%</p>
                                <p><span className="font-semibold text-red-400">คัดค้าน:</span> {sentiment.antiPercentage}%</p>
                                <p><span className="font-semibold text-gray-400">เป็นกลาง:</span> {sentiment.neutralPercentage}%</p>
                            </div>
                            <div className="mt-3">
                                <h5 className="text-sm font-semibold text-gray-200 mb-1">คำพูดที่พบบ่อย:</h5>
                                <div className="pl-4 border-l-2 border-gray-600 space-y-1">
                                    {sentiment.commonQuotes.map((q, i) => <p key={i} className="text-sm italic text-gray-400">"{q}"</p>)}
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-3">แคมเปญที่น่าสนใจ: {sentiment.notableCampaigns.join(', ')}</p>
                        </div>
                    </div>
                ))}
            </Section>
        )}
        
        <Section title="การวิเคราะห์เปรียบเทียบ: กรณีศึกษาจากต่างประเทศ">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {report.comparativeAnalysis.internationalCaseStudies.map((study, index) => (
                    <div key={index} className="p-4 bg-zinc-800 rounded-lg">
                        <h4 className="font-semibold text-white">{study.country}</h4>
                        {study.policyName && <p className="text-xs text-gray-400 mb-2">{study.policyName}</p>}
                        <p className="mt-2 text-sm text-gray-400">{study.summary}</p>
                        {study.source && <a href={study.source} target="_blank" rel="noopener noreferrer" className="text-xs text-orange-400 hover:underline mt-2 inline-block">แหล่งข้อมูล</a>}
                    </div>
                ))}
            </div>
        </Section>
        
        <Section title="ข้อเสนอแนะ">
            <ul className="space-y-2 pl-5 list-disc marker:text-[#F58220]">
                {report.recommendations.map((point, index) => (
                    <li key={index}>{point}</li>
                ))}
            </ul>
        </Section>
        
        <Section title="รายงานการวิจัยทางนิติบัญญัติจาก Agent">
            <AgentReportDisplay report={report.legislativeResearch} />
        </Section>

        {report.sources?.length > 0 &&
            <Section title="แหล่งข้อมูลอ้างอิงเพิ่มเติม">
                 <ul className="space-y-3">
                  {report.sources.map((source, index) => (
                    <li key={index} className="p-3 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors">
                      <a 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center space-x-3 group"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-[#F58220]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                        <div>
                          <p className="font-semibold text-white group-hover:text-orange-300 truncate" title={source.title || 'แหล่งข้อมูลไม่มีชื่อ'}>
                            {source.title || 'แหล่งข้อมูลไม่มีชื่อ'}
                          </p>
                          <p className="text-sm text-gray-400 truncate" title={source.uri}>{source.uri}</p>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
            </Section>
        }
    </div>
  );
};

export default ComprehensiveReportDisplay;
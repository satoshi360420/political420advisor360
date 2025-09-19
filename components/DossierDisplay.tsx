import React, { useState } from 'react';
import type { CyberIntelligenceDossier, RiskAssessment, WebSource, AnalysisResult } from '../types';
import Section from './Section';
import FurtherInvestigation from './FurtherInvestigation';

const riskLevelMap: { [key: string]: string } = {
    Low: 'ต่ำ',
    Medium: 'ปานกลาง',
    High: 'สูง',
    Critical: 'วิกฤต',
};
const likelihoodMap: { [key: string]: string } = {
    Low: 'ต่ำ',
    Medium: 'ปานกลาง',
    High: 'สูง',
};
const impactMap: { [key: string]: string } = {
    Minor: 'น้อย',
    Moderate: 'ปานกลาง',
    Severe: 'รุนแรง',
};
const strengthMap: { [key:string]: string } = {
    Weak: 'อ่อน',
    Moderate: 'ปานกลาง',
    Strong: 'แข็งแกร่ง',
};

const getRiskColor = (level: RiskAssessment['overallRiskLevel']) => {
    switch (level) {
        case 'Low': return 'bg-green-500/20 text-green-300 border-green-500';
        case 'Medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500';
        case 'High': return 'bg-orange-500/20 text-orange-300 border-orange-500';
        case 'Critical': return 'bg-red-600/20 text-red-300 border-red-500';
        default: return 'bg-gray-500/20 text-gray-300 border-gray-500';
    }
}

const getLikelihoodColor = (level: 'Low' | 'Medium' | 'High') => {
    switch (level) {
        case 'Low': return 'bg-sky-500/20 text-sky-300';
        case 'Medium': return 'bg-yellow-500/20 text-yellow-300';
        case 'High': return 'bg-red-500/20 text-red-300';
        default: return 'bg-gray-500/20 text-gray-300';
    }
}

const getImpactColor = (level: 'Minor' | 'Moderate' | 'Severe') => {
    switch (level) {
        case 'Minor': return 'bg-green-500/20 text-green-300';
        case 'Moderate': return 'bg-orange-500/20 text-orange-300';
        case 'Severe': return 'bg-red-600/20 text-red-300';
        default: return 'bg-gray-500/20 text-gray-300';
    }
}

const getStrengthColor = (level: 'Weak' | 'Moderate' | 'Strong') => {
    switch (level) {
        case 'Weak': return 'bg-gray-500/20 text-gray-300';
        case 'Moderate': return 'bg-yellow-500/20 text-yellow-300';
        case 'Strong': return 'bg-orange-500/20 text-orange-300';
        default: return 'bg-gray-500/20 text-gray-300';
    }
}

const SourceList: React.FC<{ sources: WebSource[] }> = ({ sources }) => (
    <ul className="space-y-3">
        {sources.map((source, index) => (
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
);

interface DossierDisplayProps {
    report: CyberIntelligenceDossier;
    topic: string;
    addReportToKnowledgeBase?: (result: AnalysisResult, prompt: string) => void;
}

const DossierDisplay: React.FC<DossierDisplayProps> = ({ report, topic, addReportToKnowledgeBase }) => {
  const [showInvestigation, setShowInvestigation] = useState(false);

  return (
    <div className="mt-4 font-['Kanit'] space-y-6">
        <div className="bg-[#2a2f34] rounded-xl shadow-lg p-6 sm:p-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-[#F58220] mb-2">{report.personOfInterest}</h1>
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

            <p className="text-base leading-relaxed text-gray-300 whitespace-pre-wrap">{report.executiveSummary}</p>
        </div>

        <Section title="ข้อมูลชีวประวัติ">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                <div className="md:col-span-1 space-y-3">
                    <div className="bg-zinc-800 p-3 rounded-lg">
                        <p className="font-semibold text-gray-400">ชื่อเต็ม</p>
                        <p className="text-white">{report.biographicalProfile.fullName}</p>
                    </div>
                    {report.biographicalProfile.aliases?.length > 0 &&
                        <div className="bg-zinc-800 p-3 rounded-lg">
                            <p className="font-semibold text-gray-400">ชื่ออื่น</p>
                            <p className="text-white">{report.biographicalProfile.aliases.join(', ')}</p>
                        </div>
                    }
                    {report.biographicalProfile.dateOfBirth &&
                         <div className="bg-zinc-800 p-3 rounded-lg">
                            <p className="font-semibold text-gray-400">วันเกิด</p>
                            <p className="text-white">{report.biographicalProfile.dateOfBirth}</p>
                        </div>
                    }
                     {report.biographicalProfile.nationality &&
                         <div className="bg-zinc-800 p-3 rounded-lg">
                            <p className="font-semibold text-gray-400">สัญชาติ</p>
                            <p className="text-white">{report.biographicalProfile.nationality}</p>
                        </div>
                    }
                </div>
                <div className="md:col-span-2 space-y-4">
                     <div>
                        <h4 className="font-bold text-gray-200 mb-2">สรุป</h4>
                        <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">{report.biographicalProfile.summary}</p>
                    </div>
                     <div>
                        <h4 className="font-bold text-gray-200 mb-2">ภูมิหลัง</h4>
                        <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">{report.biographicalProfile.background}</p>
                    </div>
                </div>
            </div>
             <div className="mt-6">
                <h4 className="font-bold text-gray-200 mb-2">บุคคลใกล้ชิดที่รู้จัก</h4>
                <div className="flex flex-wrap gap-2">
                    {report.biographicalProfile.knownAssociates.map((item, i) => <span key={i} className="bg-zinc-700 text-gray-300 text-xs font-medium px-2.5 py-1 rounded-full">{item}</span>)}
                </div>
            </div>
        </Section>

        <Section title="โปรไฟล์สาธารณะ">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-bold text-gray-200 mb-2">โซเชียลมีเดีย</h4>
                    <div className="space-y-2">
                        {report.publicProfile.socialMediaLinks.map((link, i) => (
                            <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-3 group bg-zinc-800 p-2 rounded-lg hover:bg-zinc-700 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 group-hover:text-[#F58220]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                <div>
                                    <p className="font-semibold text-white group-hover:text-orange-300 text-sm">{link.platform}</p>
                                    <p className="text-xs text-gray-500 truncate" title={link.url}>{link.url}</p>
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
                <div>
                    <h4 className="font-bold text-gray-200 mb-2">กิจกรรมสาธารณะล่าสุด</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        {report.publicProfile.publicActivities.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
            </div>
             <div className="mt-6">
                <h4 className="font-bold text-gray-200 mb-2">คำพูดหรือแถลงการณ์สาธารณะที่น่าสนใจ</h4>
                <div className="space-y-2">
                    {report.publicProfile.publicStatementsOrQuotes.map((quote, i) => (
                         <blockquote key={i} className="border-l-4 border-orange-500 pl-4 py-2 bg-orange-900/20 rounded-r-md text-orange-200 italic text-sm">
                            "{quote}"
                        </blockquote>
                    ))}
                </div>
            </div>
        </Section>

        <Section title="การประเมินความเสี่ยง">
            <div className="p-4 bg-zinc-800 rounded-lg">
                <h4 className="text-gray-200 font-bold mb-2">ระดับความเสี่ยงโดยรวม</h4>
                 <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold border ${getRiskColor(report.riskAssessment.overallRiskLevel)}`}>
                    {riskLevelMap[report.riskAssessment.overallRiskLevel]}
                </div>
                <p className="text-gray-300 mt-3 whitespace-pre-wrap leading-relaxed">{report.riskAssessment.riskSummary}</p>
            </div>
             <div className="mt-4">
                <h4 className="text-gray-200 font-bold mb-3">ความเสี่ยงเฉพาะด้าน</h4>
                <div className="space-y-3">
                    {report.riskAssessment.specificRisks.map((risk, i) => (
                        <div key={i} className="p-3 bg-zinc-800 rounded-lg border-l-4 border-orange-500/50">
                            <div className="flex justify-between items-start flex-wrap gap-2">
                                <p className="font-semibold text-orange-300">{risk.riskType}</p>
                                <div className="flex gap-2 text-xs font-bold">
                                    <span className={`px-2 py-0.5 rounded-full ${getLikelihoodColor(risk.likelihood)}`}>ความเป็นไปได้: {likelihoodMap[risk.likelihood]}</span>
                                    <span className={`px-2 py-0.5 rounded-full ${getImpactColor(risk.impact)}`}>ผลกระทบ: {impactMap[risk.impact]}</span>
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 font-mono mb-2">Vector: {risk.riskVector}</p>
                            <p className="text-sm text-gray-300 mt-1">{risk.description}</p>
                            {risk.mitigation && <p className="text-xs text-gray-400 mt-2"><i>ข้อเสนอแนะ: {risk.mitigation}</i></p>}
                        </div>
                    ))}
                </div>
            </div>
        </Section>

        <Section title="แผนผังเครือข่าย">
             <p className="text-gray-300 mb-4 whitespace-pre-wrap leading-relaxed">{report.networkMap.summary}</p>
             <div className="space-y-3">
                {report.networkMap.nodes.map((node, i) => (
                     <div key={i} className="p-3 bg-zinc-800 rounded-lg">
                        <div className="flex justify-between items-start flex-wrap gap-2">
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-mono bg-gray-600 text-gray-200 px-2 py-1 rounded-md flex-shrink-0">{node.type}</span>
                                <p className="font-semibold text-white">{node.id}</p>
                            </div>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getStrengthColor(node.strength)}`}>ระดับความสัมพันธ์: {strengthMap[node.strength]}</span>
                        </div>
                        <p className="text-sm text-gray-400 mt-2 pl-2 border-l-2 border-zinc-600">{node.connection}</p>
                        <p className="text-xs text-gray-500 mt-2">
                           แหล่งข้อมูล: <a href={node.source} target="_blank" rel="noopener noreferrer" className="hover:underline text-orange-400/80">{node.source}</a>
                        </p>
                    </div>
                ))}
             </div>
        </Section>
        
        {report.sources?.length > 0 && (
            <Section title="แหล่งข้อมูล">
                <SourceList sources={report.sources} />
            </Section>
        )}
    </div>
  );
};

export default DossierDisplay;

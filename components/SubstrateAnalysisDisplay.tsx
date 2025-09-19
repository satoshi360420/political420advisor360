import React from 'react';
import type { SubstrateAnalysisReport } from '../types';

const Card: React.FC<{ title: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`bg-[#2a2f34] rounded-xl shadow-lg overflow-hidden ${className}`}>
    <div className="p-4 sm:p-6">
      <h3 className="text-lg font-bold text-[#F58220] mb-4 flex items-center">{title}</h3>
      <div className="space-y-4 text-gray-300">{children}</div>
    </div>
  </div>
);

const SubstrateAnalysisDisplay: React.FC<{ report: SubstrateAnalysisReport }> = ({ report }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
      {/* Core Problem */}
      <Card title={report.coreProblem.title} className="lg:col-span-3">
        <p className="text-base leading-relaxed">{report.coreProblem.description}</p>
      </Card>
      
      {/* Arguments */}
       <div className="lg:col-span-2 space-y-6">
         <Card title="Arguments">
             <div className="space-y-6">
                {report.arguments.map((arg, idx) => (
                    <div key={idx} className="p-4 bg-zinc-800 rounded-lg">
                        <h4 className="font-semibold text-white">{arg.title}</h4>
                        <div className="mt-3 space-y-3 border-l-2 border-gray-600 pl-4">
                            <h5 className="text-sm font-semibold text-gray-300">Claims:</h5>
                            {arg.claims.map((claim, claimIdx) => (
                                <div key={claimIdx} className="text-gray-300">
                                    <p>{claim.statement}</p>
                                    <p className="text-xs text-gray-400 mt-1">Source: <span className="italic">{claim.source}</span></p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
             </div>
         </Card>
      </div>
      
      {/* Stakeholders */}
      <div className="lg:col-span-1 space-y-6">
        <Card title="Stakeholders">
            <ul className="space-y-3">
            {report.stakeholders.map((s, i) => (
                <li key={i} className="p-3 bg-zinc-800 rounded-lg">
                <p className="font-semibold text-white">{s.name} <span className="text-sm font-normal text-gray-400">({s.type})</span></p>
                <p className="text-sm text-gray-400">Stance: <span className="font-medium text-gray-300">{s.stance}</span></p>
                </li>
            ))}
            </ul>
        </Card>
        <Card title={report.publicPerception.title}>
            <p className="text-base leading-relaxed">{report.publicPerception.description}</p>
        </Card>
      </div>

      {/* Consequences */}
      <Card title="Potential Consequences" className="lg:col-span-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h4 className="font-semibold text-gray-100 mb-2">Short-Term</h4>
                <p>{report.consequences.shortTerm}</p>
            </div>
            <div>
                <h4 className="font-semibold text-gray-100 mb-2">Long-Term</h4>
                <p>{report.consequences.longTerm}</p>
            </div>
        </div>
      </Card>
      
      {/* Synthesis & Gap Analysis */}
      <Card title="Aspiration vs. Reality Gap" className="lg:col-span-3">
        <p className="text-base leading-relaxed">{report.aspirationVsRealityGap}</p>
      </Card>
      
      <div className="lg:col-span-3 bg-[#2a2f34] rounded-xl shadow-lg p-4 sm:p-6">
        <h3 className="text-lg font-bold text-[#F58220] mb-4">Synthesis</h3>
        <p className="text-base leading-relaxed text-gray-300">{report.synthesis}</p>
      </div>
    </div>
  );
};

export default SubstrateAnalysisDisplay;

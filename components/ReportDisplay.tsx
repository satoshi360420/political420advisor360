
import React from 'react';
import type { PolicyAnalysisReport, Argument, Stakeholder } from '../types';

const IdBadge: React.FC<{ id: string }> = ({ id }) => (
  <span className="inline-block bg-gray-600 text-gray-200 text-xs font-mono px-2 py-1 rounded-md mr-2 align-middle">{id}</span>
);

const Card: React.FC<{ title: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`bg-[#2a2f34] rounded-xl shadow-lg overflow-hidden ${className}`}>
    <div className="p-4 sm:p-6">
      <h3 className="text-lg font-bold text-[#F58220] mb-4 flex items-center">{title}</h3>
      <div className="space-y-4 text-gray-300">{children}</div>
    </div>
  </div>
);

const StakeholderList: React.FC<{ title: string; stakeholders: Stakeholder[] }> = ({ title, stakeholders }) => (
  <div>
    <h4 className="font-semibold text-gray-100 mb-2">{title}</h4>
    <ul className="space-y-3">
      {stakeholders.map((s, i) => (
        <li key={i} className="p-3 bg-zinc-800 rounded-lg">
          <p className="font-semibold text-white">{s.name} <span className="text-sm font-normal text-gray-400">({s.type})</span></p>
          <p className="text-sm text-gray-400">Makes Argument: <span className="font-mono text-gray-300">{s.makesArgumentId}</span></p>
        </li>
      ))}
    </ul>
  </div>
);


const ReportDisplay: React.FC<{ report: PolicyAnalysisReport }> = ({ report }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
      {/* Executive Summary */}
      <div className="lg:col-span-3 bg-[#2a2f34] rounded-xl shadow-lg p-4 sm:p-6">
        <h3 className="text-lg font-bold text-[#F58220] mb-4">Executive Summary</h3>
        <p className="text-base leading-relaxed text-gray-300">{report.executiveSummary}</p>
      </div>

      {/* Core Problem */}
      <Card title={<><IdBadge id={report.problem.id} /> {report.problem.title}</>} className="lg:col-span-3">
        <p className="text-base leading-relaxed">{report.problem.description}</p>
      </Card>

      {/* Strategic Recommendations / Proposed Solution */}
       <Card 
         title={<><IdBadge id={report.proposedSolution.id} /> Proposed Solution</>} 
         className="lg:col-span-1 lg:row-start-3"
       >
        <div>
           <p className="text-base"><span className="font-bold text-gray-100">Stance: </span>
            <span className="font-bold text-[#F58220]">{report.proposedSolution.suggestedStance}</span>
           </p>
           <p className="mt-4"><span className="font-bold text-gray-100">Justification: </span>{report.proposedSolution.justification}</p>
           <div className="mt-4">
               <h4 className="font-bold text-gray-100 mb-2">Talking Points:</h4>
               <ul className="space-y-2 pl-4 list-disc list-outside marker:text-[#F58220]">
                   {report.proposedSolution.talkingPoints.map((point, i) => <li key={i}>{point}</li>)}
               </ul>
           </div>
        </div>
      </Card>
      
      {/* Contending Arguments */}
      <div className="lg:col-span-2 lg:row-start-3 space-y-6">
         <div className="bg-[#2a2f34] rounded-xl shadow-lg p-4 sm:p-6">
             <h3 className="text-lg font-bold text-[#F58220] mb-4">Contending Arguments</h3>
             <div className="space-y-6">
                {report.contendingArguments.map((arg: Argument) => (
                    <div key={arg.id} className="p-4 bg-zinc-800 rounded-lg">
                        <h4 className="font-semibold text-white flex items-center"><IdBadge id={arg.id} /> {arg.title}</h4>
                        <p className="text-sm text-orange-300/80 mt-1 mb-3">Frame: {arg.frame}</p>
                        <div className="space-y-3 border-l-2 border-gray-600 pl-4">
                            <h5 className="text-sm font-semibold text-gray-300">Claims:</h5>
                            {arg.claims.map(claim => (
                                <div key={claim.id}>
                                    <p className="text-gray-300 flex items-start">
                                      <IdBadge id={claim.id} />
                                      <span>{claim.statement}</span>
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
             </div>
         </div>
      </div>


      {/* Stakeholder Analysis */}
      <Card title="Stakeholder Analysis" className="lg:col-span-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <StakeholderList title="Proponents" stakeholders={report.stakeholderAnalysis.proponents} />
          <StakeholderList title="Opponents" stakeholders={report.stakeholderAnalysis.opponents} />
        </div>
      </Card>

      {/* Comparative Analysis */}
      <div className="lg:col-span-3 bg-[#2a2f34] rounded-xl shadow-lg p-4 sm:p-6">
        <h3 className="text-lg font-bold text-[#F58220] mb-4">Comparative Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {report.comparativeAnalysis.map((c, i) => (
                <div key={i} className="p-4 bg-zinc-800 rounded-lg">
                    <h4 className="font-semibold text-white">{c.jurisdiction}</h4>
                    <p className="mt-2"><span className="font-semibold text-gray-300">Approach:</span> {c.approach}</p>
                    <p className="mt-1"><span className="font-semibold text-gray-300">Outcome:</span> {c.outcome}</p>
                    <p className="mt-2 text-sm italic text-gray-400"><span className="font-semibold not-italic text-gray-300">Lessons Learned:</span> {c.lessonsLearned}</p>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default ReportDisplay;

import React, { useState } from 'react';
import type { InvestigationContext, AnalysisResult } from '../types';
import FurtherInvestigation from './FurtherInvestigation';

const Section: React.FC<{ 
    title: React.ReactNode; 
    children: React.ReactNode; 
    className?: string;
    onExport?: () => void;
    investigationContext?: InvestigationContext;
    investigationTopic?: string;
    addReportToKnowledgeBase?: (result: AnalysisResult, prompt: string) => void;
}> = ({ 
    title, 
    children, 
    className = '', 
    onExport,
    investigationContext,
    investigationTopic,
    addReportToKnowledgeBase
}) => {
  const [showInvestigation, setShowInvestigation] = useState(false);

  const handleExport = (e: React.MouseEvent) => {
    e.stopPropagation();
    if(onExport) {
      onExport();
    }
  };

  const handleToggleInvestigation = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowInvestigation(prev => !prev);
  }

  const Header = () => (
    <div className="p-4 sm:p-6 border-b border-zinc-700/50">
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#F58220] flex items-center gap-3">{title}</h2>
            <div className="flex items-center gap-3">
              {investigationContext && (
                 <button onClick={handleToggleInvestigation} className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-zinc-700" title="สืบค้นเพิ่มเติมในส่วนนี้" aria-label="สืบค้นเพิ่มเติมในส่วนนี้">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                 </button>
              )}
              {onExport && (
                 <button onClick={handleExport} className="text-gray-400 hover:text-white transition-colors" aria-label="ส่งออกส่วนนี้">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                 </button>
              )}
            </div>
        </div>
      </div>
  );

  return (
    <div className={`mt-8 bg-[#2a2f34] rounded-xl shadow-lg overflow-hidden ${className}`}>
      <Header />
      <div className="p-4 sm:p-6 space-y-4 text-gray-300">
          {children}
          {showInvestigation && investigationContext && investigationTopic && addReportToKnowledgeBase && (
              <div className="pt-4 mt-4 border-t border-zinc-700/50">
                  <FurtherInvestigation context={investigationContext} topic={investigationTopic} addReportToKnowledgeBase={addReportToKnowledgeBase} />
              </div>
          )}
      </div>
    </div>
  );
};

export default Section;

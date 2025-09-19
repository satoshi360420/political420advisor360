import React from 'react';
import type { DraftComparisonReport } from '../types';

const Card: React.FC<{ title: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`bg-[#2a2f34] rounded-xl shadow-lg overflow-hidden ${className}`}>
    <div className="p-4 sm:p-6">
      <h3 className="text-lg font-bold text-[#F58220] mb-4 flex items-center">{title}</h3>
      <div className="space-y-4 text-gray-300">{children}</div>
    </div>
  </div>
);

const DraftComparisonDisplay: React.FC<{ report: DraftComparisonReport }> = ({ report }) => {
  return (
    <div className="space-y-6 mt-8">
      {/* Overall Summary */}
      <div className="lg:col-span-3 bg-[#2a2f34] rounded-xl shadow-lg p-4 sm:p-6">
        <h3 className="text-lg font-bold text-[#F58220] mb-4">Overall Summary of Differences</h3>
        <p className="text-base leading-relaxed text-gray-300">{report.overallSummary}</p>
      </div>

      {/* Thematic Comparison */}
      <Card title="Thematic Comparison">
        <div className="space-y-8">
          {report.comparisonPoints.map((point, index) => (
            <div key={index} className="p-4 bg-zinc-800/70 rounded-lg">
              <h4 className="text-xl font-semibold text-white mb-4 border-b border-gray-600 pb-2">
                Topic: <span className="text-orange-300">{point.topic}</span>
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                {point.drafts.map((draft, draftIndex) => (
                  <div key={draftIndex}>
                    <h5 className="font-bold text-gray-100 mb-2">{draft.draftName}</h5>
                    <p className="text-sm text-gray-300 leading-relaxed">{draft.summaryOfApproach}</p>
                  </div>
                ))}
              </div>

              <div>
                <h5 className="font-bold text-gray-100 mb-2">Key Differences</h5>
                <p className="text-sm text-gray-300 leading-relaxed bg-zinc-900 p-3 rounded-md">{point.keyDifferences}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default DraftComparisonDisplay;

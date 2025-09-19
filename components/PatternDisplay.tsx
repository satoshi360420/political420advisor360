import React from 'react';
import type { PatternResult } from '../types';

const Card: React.FC<{ title: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`bg-[#2a2f34] rounded-xl shadow-lg overflow-hidden ${className}`}>
    <div className="p-4 sm:p-6">
      <h3 className="text-lg font-bold text-[#F58220] mb-4 flex items-center">{title}</h3>
      <div className="space-y-4 text-gray-300">{children}</div>
    </div>
  </div>
);

const PatternDisplay: React.FC<{ result: PatternResult }> = ({ result }) => {
  return (
    <div className="mt-8">
      <Card title={result.patternTitle}>
        <pre className="whitespace-pre-wrap break-words bg-zinc-800 p-4 rounded-lg font-sans text-base leading-relaxed">
            {result.output}
        </pre>
      </Card>
    </div>
  );
};

export default PatternDisplay;

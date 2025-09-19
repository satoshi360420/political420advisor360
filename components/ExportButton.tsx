
import React from 'react';
import type { AnalysisResult } from '../types';
import { exportResult } from '../utils/exportUtils';

const ExportButton: React.FC<{ result: AnalysisResult, prompt: string }> = ({ result, prompt }) => {
  const handleExport = () => {
    exportResult(result, prompt);
  };

  return (
    <button
      onClick={handleExport}
      title="ส่งออกเป็น Markdown"
      className="flex items-center space-x-2 bg-gray-600/50 text-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-500/80 hover:text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2a2f34] focus:ring-orange-400"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      <span className="text-sm font-medium">ส่งออก</span>
    </button>
  );
};

export default ExportButton;
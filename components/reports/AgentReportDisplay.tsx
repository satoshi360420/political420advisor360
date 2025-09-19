
import React from 'react';
import type { AgentReport } from '../../types';

const AgentReportDisplay: React.FC<{ report: AgentReport }> = ({ report }) => {
  return (
    <div className="space-y-8 mt-8">
      {/* Main Report */}
      <div className="bg-[#2a2f34] rounded-xl shadow-lg overflow-hidden">
        <div className="p-4 sm:p-6">
          <h3 className="text-xl font-bold text-[#F58220] mb-4">รายงานจาก Agent (ผู้ช่วย AI)</h3>
          <pre className="whitespace-pre-wrap break-words font-['Kanit'] text-gray-200 text-base leading-relaxed bg-[#212529] p-4 rounded-lg">
            {report.report}
          </pre>
        </div>
      </div>

      {/* Sources */}
      {report.sources && report.sources.length > 0 && (
        <div className="bg-[#2a2f34] rounded-xl shadow-lg overflow-hidden">
          <div className="p-4 sm:p-6">
            <h3 className="text-xl font-bold text-[#F58220] mb-4">แหล่งข้อมูลที่ใช้ (Sources)</h3>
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
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentReportDisplay;
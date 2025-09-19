import React, { useState, useCallback, useEffect } from 'react';
import { generateIntelligenceBriefing } from '../../services/geminiService';
import type { AnalysisResult, SavedReport } from '../../types';
import BriefingDisplay from '../reports/BriefingDisplay';
import ExportButton from '../ExportButton';
import LoadingSpinner from '../icons/LoadingSpinner';
import CheckIcon from '../icons/CheckIcon';
import BriefingDisplaySkeleton from '../skeletons/BriefingDisplaySkeleton';

const engineConfig = {
    title: "เครื่องมือวิเคราะห์นโยบายอัจฉริยะ",
    description: "สร้างบทสรุปข่าวกรองเชิงลึกหลายมิติสำหรับประเด็นทางกฎหมายที่สำคัญ AI จะใช้ Google Search เพื่อวิเคราะห์ จัดทำคะแนนความน่าเชื่อถือ และเสนอแนะแนวทางที่เป็นประโยชน์",
    buttonText: "สร้างบทสรุปข่าวกรอง",
    promptLabel: "ป้อนหัวข้อกฎหมายหรือประเด็นที่น่าสนใจ",
    promptPlaceholder: "เช่น ร่างพระราชบัญญัติการขนส่งทางราง",
    exampleText: "ร่างพระราชบัญญัติการขนส่งทางราง"
};


interface PolicyAdvisorToolProps {
    addReportToKnowledgeBase: (result: AnalysisResult, prompt: string) => void;
    initialPrompt?: string;
    savedReports: SavedReport[];
    isApiReady: boolean;
    onDeeperSearch: (topic: string) => void;
    isSearchingDeeper: boolean;
}

const PolicyAdvisorTool: React.FC<PolicyAdvisorToolProps> = ({ addReportToKnowledgeBase, initialPrompt, savedReports, isApiReady, onDeeperSearch, isSearchingDeeper }) => {
  const [inputText, setInputText] = useState(engineConfig.exampleText);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialPrompt) {
        setInputText(initialPrompt);
    }
  }, [initialPrompt]);

  const handleAnalyzeClick = useCallback(async () => {
    if (!inputText || !isApiReady) {
      if (!isApiReady) {
          setError("API Key ยังไม่ได้ตั้งค่า กรุณาใส่คีย์เพื่อดำเนินการต่อ");
      } else {
         setError("กรุณาป้อนหัวข้อที่ต้องการวิเคราะห์");
      }
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setCurrentPrompt(inputText);

    try {
        const result = await generateIntelligenceBriefing(inputText);
        const newAnalysisResult: AnalysisResult = { type: 'briefing', data: result };
        setAnalysisResult(newAnalysisResult);
    } catch (e) {
      console.error("Failed to get or parse intelligence briefing:", e);
      if (e instanceof Error) {
        setError(`เกิดข้อผิดพลาด: ${e.message} กรุณาตรวจสอบคอนโซลสำหรับรายละเอียด`);
      } else {
        setError("เกิดข้อผิดพลาดที่ไม่รู้จักระหว่างการวิเคราะห์ AI อาจส่งคืนรูปแบบที่ไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง");
      }
    } finally {
      setIsLoading(false);
    }
  }, [inputText, isApiReady]);
  
  const isAlreadySaved = analysisResult && savedReports.some(r => r.originalPrompt === currentPrompt && r.result.type === analysisResult.type);

  return (
    <>
      <div className="bg-[#2a2f34] p-6 sm:p-8 rounded-xl shadow-2xl border-t-4 border-[#F58220]">
        <h2 className="text-2xl font-bold text-white mb-1">{engineConfig.title}</h2>
        <p className="text-gray-400 mb-6 min-h-[20px]">{engineConfig.description}</p>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="topic-input" className="block text-sm font-medium text-gray-300 mb-1">{engineConfig.promptLabel}</label>
            <input
              id="topic-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading || !isApiReady}
              className="w-full bg-[#212529] border border-gray-600 rounded-lg p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-shadow disabled:opacity-50"
              placeholder={engineConfig.promptPlaceholder}
            />
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={handleAnalyzeClick}
            disabled={isLoading || !inputText || !isApiReady}
            className="w-full flex items-center justify-center bg-[#F58220] text-[#212529] font-bold py-3 px-4 rounded-lg hover:bg-orange-500 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-orange-500/50 disabled:bg-gray-500 disabled:cursor-not-allowed shadow-lg shadow-orange-500/20 hover:scale-[1.02] transform"
          >
            {isLoading ? <LoadingSpinner className="w-6 h-6" /> : !isApiReady ? "จำเป็นต้องใช้ API Key" : engineConfig.buttonText}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6 bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg" role="alert">
          <strong className="font-bold">ข้อผิดพลาด: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {isLoading && (
        <div className="mt-8">
            <div className="flex justify-between items-center mb-2 pb-2 border-b-2 border-gray-700">
                <div className="animate-pulse bg-zinc-700/50 h-8 w-3/4 rounded-md" />
                <div className="flex items-center space-x-3">
                    <div className="animate-pulse bg-zinc-700/50 h-8 w-28 rounded-lg" />
                    <div className="animate-pulse bg-zinc-700/50 h-8 w-20 rounded-lg" />
                    <div className="animate-pulse bg-zinc-700/50 h-8 w-24 rounded-lg" />
                </div>
            </div>
            <BriefingDisplaySkeleton />
        </div>
      )}

      {!isLoading && analysisResult && analysisResult.type === 'briefing' && (
         <div className="mt-8 space-y-12">
            <div>
               <div className="flex justify-between items-center mb-2 pb-2 border-b-2 border-gray-700">
                   <h2 className="text-2xl font-bold text-white truncate" title={analysisResult.data.topic}>
                       <span className="text-[#F58220]">{analysisResult.data.topic}</span>
                   </h2>
                   <div className="flex items-center space-x-3">
                        <button
                          onClick={() => onDeeperSearch(currentPrompt)}
                          disabled={isSearchingDeeper}
                          title="สืบค้นเชิงลึกเกี่ยวกับหัวข้อนี้"
                          className="flex items-center space-x-2 bg-indigo-600/80 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-500/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2a2f34] focus:ring-indigo-400 disabled:opacity-50 disabled:cursor-wait"
                        >
                          {isSearchingDeeper ? <LoadingSpinner className="w-5 h-5" /> : 
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8zm5 1a1 1 0 011-1h2a1 1 0 110 2H8a1 1 0 01-1-1z" clipRule="evenodd" />
                          </svg>
                          }
                          <span className="text-sm font-medium">สืบค้นเชิงลึก</span>
                        </button>
                        {isAlreadySaved ? (
                            <div className="flex items-center space-x-1.5 text-green-400">
                                <CheckIcon className="w-5 h-5" />
                                <span className="text-sm font-medium">บันทึกแล้ว</span>
                            </div>
                        ) : (
                            <button
                                onClick={() => addReportToKnowledgeBase(analysisResult, currentPrompt)}
                                title="เพิ่มรายงานนี้ไปยังคลังความรู้"
                                className="flex items-center space-x-2 bg-blue-600/80 text-white px-3 py-1.5 rounded-lg hover:bg-blue-500/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2a2f34] focus:ring-blue-400"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                                </svg>
                                <span className="text-sm font-medium">บันทึกลงคลังความรู้</span>
                            </button>
                        )}
                        <ExportButton result={analysisResult} prompt={currentPrompt} />
                    </div>
               </div>
               <BriefingDisplay report={analysisResult.data} topic={currentPrompt} addReportToKnowledgeBase={addReportToKnowledgeBase} />
            </div>
         </div>
      )}
    </>
  );
};

export default PolicyAdvisorTool;
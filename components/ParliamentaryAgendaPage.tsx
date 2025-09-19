
import React, { useState, useCallback, useEffect } from 'react';
import { generateIntelligenceBriefing } from '../services/geminiService';
import type { AnalysisResult, SavedReport } from '../types';
import BriefingDisplay from './reports/BriefingDisplay';
import ExportButton from './ExportButton';
import LoadingSpinner from './icons/LoadingSpinner';
import CheckIcon from './icons/CheckIcon';

const engineConfig = {
    title: "วาระการประชุมรัฐสภา",
    description: "สร้างบทสรุปข่าวกรองเชิงกลยุทธ์สำหรับประเด็นทางกฎหมายที่สำคัญ AI จะใช้ Google Search เพื่อวิเคราะห์ จัดทำคะแนนความน่าเชื่อถือ และเสนอแนะแนวทางที่เป็นประโยชน์เพื่อชิงความได้เปรียบทางการเมือง",
    buttonText: "สร้างบทสรุปข่าวกรอง",
    promptLabel: "ป้อนหัวข้อกฎหมายหรือประเด็นที่น่าสนใจ",
    promptPlaceholder: "เช่น ร่างพระราชบัญญัติการขนส่งทางราง",
    exampleText: "ร่างพระราชบัญญัติการขนส่งทางราง"
};

interface ParliamentaryAgendaPageProps {
    addReportToKnowledgeBase: (result: AnalysisResult, prompt: string) => void;
    initialPrompt?: string;
    savedReports: SavedReport[];
    isApiReady: boolean;
    onDeeperSearch: (topic: string) => void;
    isSearchingDeeper: boolean;
}

const ParliamentaryAgendaPage: React.FC<ParliamentaryAgendaPageProps> = ({ addReportToKnowledgeBase, initialPrompt, savedReports, isApiReady, onDeeperSearch, isSearchingDeeper }) => {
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

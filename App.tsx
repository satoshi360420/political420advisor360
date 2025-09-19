import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import KnowledgeBasePage from './components/KnowledgeBasePage';
import SituationRoomPage from './components/SituationRoomPage';
import ToolsPage from './components/ToolsPage';
import Tabs from './components/Tabs';
import type { AnalysisResult, SavedReport, ProcurementAnalysisReport, IntelligenceBriefing, Comment } from './types';
import { initializeGeminiClient, runDeeperSearch, generateIntelligenceBriefing, generateProcurementAnalysis } from './services/geminiService';
import { initializeOpenAIClient } from './services/openaiService';
import { initialReports } from './seededReports';
import FileUploadPage from './components/FileUploadPage';

// FIX: Aligned ActiveTool type to only include tools present in ToolsPage and removed settings. This resolves the original TypeScript error.
type ActiveTool = 'policy' | 'cyber';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('agenda');
  const [savedReports, setSavedReports] = useState<SavedReport[]>(() => {
    try {
        const item = window.localStorage.getItem('savedReports');
        if (item) {
            return JSON.parse(item);
        } else {
            const initialReportsWithTimestamps = initialReports.map(report => ({
                ...report,
                comments: [],
                timestamp: report.timestamp || new Date().toISOString()
            }));
            window.localStorage.setItem('savedReports', JSON.stringify(initialReportsWithTimestamps));
            return initialReportsWithTimestamps;
        }
    } catch (error) {
        console.error("Error interacting with localStorage", error);
        return [];
    }
  });

  const [navigationState, setNavigationState] = useState<{ tool: ActiveTool, prompt: string } | null>(null);
  
  // FIX: Removed UI-based API key management states to comply with guidelines.
  const [isApiReady, setIsApiReady] = useState(false);

  const [isSearchingDeeper, setIsSearchingDeeper] = useState(false);
  const [deeperSearchError, setDeeperSearchError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [viewReportId, setViewReportId] = useState<string | null>(null);


  useEffect(() => {
    // FIX: API key is now exclusively sourced from process.env.API_KEY per guidelines.
    // UI for key management has been removed.
    if (process.env.API_KEY) {
        initializeGeminiClient(process.env.API_KEY);
        setIsApiReady(true);
    } else {
        console.error("API_KEY environment variable not set.");
        setIsApiReady(false);
    }
    
    // Kept OpenAI logic as per original, assuming it might be configured differently.
    // But removed UI for it.
    const savedKeysRaw = window.localStorage.getItem('apiKeys');
    if(savedKeysRaw){
        try {
            const savedKeys = JSON.parse(savedKeysRaw);
            if (savedKeys.openai) {
                initializeOpenAIClient(savedKeys.openai);
            }
        } catch (e) {
            console.error("Could not parse OpenAI API keys from localStorage", e);
        }
    }
  }, []);

  // FIX: Removed handleKeysSave as API keys are no longer managed via UI.


  useEffect(() => {
    try {
        window.localStorage.setItem('savedReports', JSON.stringify(savedReports));
    } catch (error) {
        console.error("Error writing to localStorage", error);
    }
  }, [savedReports]);

  const addReportToKnowledgeBase = (result: AnalysisResult, prompt: string): string => {
    const existingReport = savedReports.find(r => r.originalPrompt === prompt && r.result.type === result.type);
    if (existingReport) {
      return existingReport.id;
    }

    const newReport: SavedReport = {
      id: new Date().toISOString() + Math.random(),
      originalPrompt: prompt,
      result: result,
      timestamp: new Date().toISOString(),
      comments: [],
    };
    
    setSavedReports(prev => [newReport, ...prev]);
    return newReport.id;
  };
  
  const addCommentToReport = (reportId: string, text: string) => {
      setSavedReports(prev => prev.map(report => {
          if (report.id === reportId) {
              const newComment: Comment = {
                  id: Date.now().toString(),
                  author: 'ศิรินทร์ สงวนสิน',
                  text: text,
                  timestamp: new Date().toISOString(),
              };
              const updatedComments = [...(report.comments || []), newComment];
              return { ...report, comments: updatedComments };
          }
          return report;
      }));
  };

  const deleteReport = (reportId: string) => {
    setSavedReports(prevReports => prevReports.filter(report => report.id !== reportId));
  };

  const handleDeeperSearch = async (topic: string) => {
      if (!isApiReady) {
          setDeeperSearchError("API Key is not configured. Please set the API_KEY environment variable.");
          return;
      }
      setIsSearchingDeeper(true);
      setDeeperSearchError(null);
      try {
          const prompt = `Conduct a deeper, more detailed investigation into the following topic: "${topic}". Provide a comprehensive report with multiple perspectives and detailed findings.`;
          const result = await runDeeperSearch(prompt);
          const newReportId = addReportToKnowledgeBase({ type: 'agent_report', data: result }, `Deep Search: ${topic}`);
          setViewReportId(newReportId);
          setActiveTab('knowledge');
      } catch (e) {
          console.error("Deeper search failed:", e);
          const errorMsg = e instanceof Error ? e.message : "เกิดข้อผิดพลาดที่ไม่รู้จัก";
          setDeeperSearchError(`การสืบค้นเชิงลึกผิดพลาด: ${errorMsg}`);
      } finally {
          setIsSearchingDeeper(false);
      }
  };
  
  const handleViewReport = (reportId: string) => {
    setViewReportId(reportId);
    setActiveTab('knowledge');
  };
  
  const handleGenerateFromAlert = async (topic: string, type: 'briefing' | 'procurement', data?: IntelligenceBriefing | ProcurementAnalysisReport) => {
    setIsGenerating(true);
    setGenerationError(null);
    try {
        let newReportResult: AnalysisResult;
        if (data) {
           newReportResult = { type, data } as AnalysisResult;
        } else if (type === 'briefing') {
            const resultData = await generateIntelligenceBriefing(topic);
            newReportResult = { type: 'briefing', data: resultData };
        } else { // procurement
            const resultData = await generateProcurementAnalysis(topic);
            newReportResult = { type: 'procurement', data: resultData };
        }
        
        const newId = addReportToKnowledgeBase(newReportResult, topic);
        handleViewReport(newId);

    } catch (e) {
        console.error("Generation from alert failed:", e);
        const errorMsg = e instanceof Error ? e.message : "เกิดข้อผิดพลาดที่ไม่รู้จัก";
        setGenerationError(`การสร้างรายงานผิดพลาด: ${errorMsg}`);
    } finally {
        setIsGenerating(false);
    }
  };


  const handleUseAsBase = (report: SavedReport) => {
    let tool: ActiveTool = 'policy';
    if (report.result.type === 'dossier') tool = 'cyber';
    
    const prompt = report.result.type === 'agent_report' 
      ? report.originalPrompt.replace('Deep Search: ', '') 
      : report.originalPrompt;

    setNavigationState({ tool, prompt });
    setActiveTab('tools');
  };
  
  useEffect(() => {
    // Clear navigation state after it has been consumed by the ToolsPage
    if (activeTab !== 'tools' && navigationState) {
      setNavigationState(null);
    }
  }, [activeTab, navigationState]);
  
  const renderActiveTab = () => {
    switch(activeTab) {
      case 'agenda':
        return <SituationRoomPage savedReports={savedReports} onViewReport={handleViewReport} onGenerateFromAlert={handleGenerateFromAlert} isGenerating={isGenerating} />;
      case 'tools':
        return <ToolsPage 
                  savedReports={savedReports} 
                  isApiReady={isApiReady} 
                  onDeeperSearch={handleDeeperSearch} 
                  isSearchingDeeper={isSearchingDeeper}
                  addReportToKnowledgeBase={addReportToKnowledgeBase}
                  initialNavigationState={navigationState}
                  onNavigationConsumed={() => setNavigationState(null)}
               />;
      case 'file_upload':
        return <FileUploadPage 
                 isApiReady={isApiReady}
                 addReportToKnowledgeBase={addReportToKnowledgeBase}
                 savedReports={savedReports}
               />;
      case 'knowledge':
        return <KnowledgeBasePage 
                  reports={savedReports} 
                  onUseAsBase={handleUseAsBase} 
                  setActiveTab={setActiveTab} 
                  onDeeperSearch={handleDeeperSearch} 
                  isSearchingDeeper={isSearchingDeeper} 
                  addReportToKnowledgeBase={addReportToKnowledgeBase} 
                  addCommentToReport={addCommentToReport}
                  deleteReport={deleteReport} 
                  initialSelectedReportId={viewReportId} 
                  onViewReportReady={() => setViewReportId(null)} 
               />;
      default:
        return <SituationRoomPage savedReports={savedReports} onViewReport={handleViewReport} onGenerateFromAlert={handleGenerateFromAlert} isGenerating={isGenerating} />;
    }
  }


  return (
    <div className="text-gray-200 min-h-screen font-['Kanit']">
      {/* FIX: Removed ApiKeyModal to comply with guidelines */}
      <Header />
      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isApiReady && (
          <div className="mb-4 bg-yellow-900/50 border border-yellow-700 text-yellow-200 px-4 py-3 rounded-lg" role="alert">
            <strong className="font-bold">คำเตือน: </strong>
            <span className="block sm:inline">ไม่ได้ตั้งค่า Gemini API Key ใน environment variable (API_KEY) ฟังก์ชัน AI จะถูกปิดใช้งาน</span>
          </div>
        )}
        {deeperSearchError && (
          <div className="mb-4 bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg" role="alert">
            <strong className="font-bold">ข้อผิดพลาด: </strong>
            <span className="block sm:inline">{deeperSearchError}</span>
          </div>
        )}
         {generationError && (
          <div className="mb-4 bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg" role="alert">
            <strong className="font-bold">ข้อผิดพลาด: </strong>
            <span className="block sm:inline">{generationError}</span>
          </div>
        )}
        {renderActiveTab()}
      </main>
    </div>
  );
};

export default App;
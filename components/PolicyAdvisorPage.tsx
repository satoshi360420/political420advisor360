
import React, { useState, useCallback, useEffect } from 'react';
import { generatePolicyIntelligenceBrief, generatePlan } from '../services/geminiService';
import type { AnalysisResult, SavedReport } from '../types';
import ComprehensiveReportDisplay from './reports/ComprehensiveReportDisplay';
import PlanDisplay from './reports/PlanDisplay';
import ExportButton from './ExportButton';
import LoadingSpinner from './icons/LoadingSpinner';
import LanguageToggle from './LanguageToggle';
import CheckIcon from './icons/CheckIcon';

const intelligenceConfig = {
    title: "เครื่องมือวิเคราะห์นโยบายอัจฉริยะ",
    description: "สร้างบทสรุปข่าวกรองเชิงลึกหลายมิติ (ภาษาไทยหรืออังกฤษ) ประกอบด้วยการค้นข้อมูลบนเว็บ การวิเคราะห์ข้อโต้แย้งและผู้มีส่วนได้เสีย และการเปรียบเทียบร่างกฎหมาย ตามแม่แบบ SYSTEM BLUEPRINT",
    buttonText: "สร้างบทสรุปข่าวกรอง",
    promptLabel: "ป้อนหัวข้อสำหรับการวิเคราะห์ฉบับเต็ม (หรือใช้ตัวอย่างด้านล่าง)",
    promptPlaceholder: "เช่น วิเคราะห์นโยบายดิจิทัลวอลเล็ตของไทยฉบับสมบูรณ์...",
    exampleText: `Issue: Cannabis (กัญชา) in Thailand.

Provide a complete policy intelligence brief based on the SYSTEM BLUEPRINT. The report must be in Thai.

This is for a team of 151 members, so the analysis must be extremely detailed, covering all perspectives to ensure everyone has a complete understanding from a single document. Do not remove any detail; more information is better.

Core Task: Analyze the complex landscape of cannabis policy in Thailand following its decriminalization and the subsequent push for re-regulation. The analysis must be non-biased, grounded in legal scholarship and global trends, and rise above political maneuvering to serve the national interest.

Required Sections (Based on SYSTEM BLUEPRINT — POLICY INTELLIGENCE ENGINE):
1.  **Executive Summary:** Summarize the Thai public debate, current legal status, and the public health, social, and economic implications.
2.  **Substrate Argument Graph:** Map the core arguments for (Pro) and against (Con) cannabis liberalization.
    *   Pro: Healthcare benefits, economic revenue (billion-baht industry, "fields of gold"), individual freedom ("freedom of choice" vs. alcohol), global trends toward legalization.
    *   Con: Youth risk, moral/social values, enforcement gaps, public health crisis (increased psychosis/poisoning cases), lack of control vs. alcohol.
3.  **Social Media Sentiment:** Analyze sentiment on X (Twitter) for key hashtags like #ปลดล็อกกัญชา. Include sentiment percentages (e.g., 71% Pro), common quotes (e.g., "เสรีกัญชาเพื่อเสรีภาพ"), and notable campaigns.
4.  **Party Draft Comparison & Stances:** Compare legislative drafts and stances from major parties.
    *   Bhumjaithai (e.g., Cannabis Act Vol. 1, Full Legalization, no age restriction clause).
    *   Pheu Thai (e.g., Health Cannabis Act, Partial/Medical only).
    *   Move Forward (e.g., Youth Protection Act, Restrictive, penalizes recreational usage).
5.  **Stakeholder Analysis:** Identify and categorize all key stakeholders.
    *   **Beneficiaries:** Medical patients, researchers, ethnic groups (Hmong), community enterprises.
    *   **Disadvantaged:** Recreational users, unregulated businesses, advertising industry.
    *   **Other Stakeholders:** List all relevant government ministries (Public Health, Commerce, etc.), medical councils (Pediatric, Psychiatric), industry associations, and NGOs.
6.  **Risk/Impact Analysis:** Detail the risks and impacts on public health, the economy, and social cohesion.
7.  **Comparative Analysis (International Case Studies):** Analyze approaches and outcomes in Canada (full legalization, tax revenue), Uruguay (state control), and Germany (decriminalization, cannabis clubs).
8.  **Recommendations / Recommended Positioning:** Propose a strategic position based on the analysis. Example: "Support Partial Legalization with Age Controls, Harmonize with Global Best Practices, Emphasize public health & regulation." Provide detailed, actionable recommendations for improvement.
9.  **Sources:** List key sources used, such as parliament.go.th, international legal databases, and major news outlets.`,
};

const deconstructConfig = {
    title: "เครื่องมือวิเคราะห์ด้วย Substrate Framework",
    description: "วิเคราะห์และแยกองค์ประกอบเอกสารเชิงกลยุทธ์ พันธกิจ หรือแถลงการณ์ทางการเมือง ออกเป็นส่วนประกอบหลักที่เชื่อมโยงกัน (เช่น ความท้าทาย เป้าหมาย กลยุทธ์) โดยใช้ Substrate Framework",
    buttonText: "วิเคราะห์แผนกลยุทธ์",
    promptLabel: "วางเอกสารกลยุทธ์ของคุณด้านล่าง",
    promptPlaceholder: "เช่น แผน 10 ปีเพื่อความมั่นคงทางพลังงานแห่งชาติ...",
    exampleText: `Scope: A 10-year plan for Thailand's transition to a green economy.

Mission: To transform Thailand into a leading sustainable economy in Southeast Asia by 2035, balancing economic growth with environmental preservation and social equity.

Challenges:
- High dependency on fossil fuels and imported energy.
- Lack of public awareness and incentives for green practices.
- Insufficient infrastructure for renewable energy and waste management.
- Traditional industries resistant to change.

Goals:
- Reduce carbon emissions by 40% from 2020 levels by 2035.
- Increase the share of renewable energy in the national grid to 50%.
- Create 250,000 jobs in green sectors.
- Achieve a 95% recycling rate in major urban centers.

Strategies:
- **Carbon Tax & Cap-and-Trade:** Introduce a progressive carbon tax on heavy industries and establish a national emissions trading system.
- **Renewable Energy Subsidies:** Provide significant subsidies and tax breaks for investments in solar, wind, and biomass energy projects.
- **Nationwide Education Campaign:** Launch a multi-platform campaign to promote recycling, energy conservation, and sustainable consumption.
- **Green Infrastructure Fund:** Establish a government-backed fund to provide low-interest loans for green infrastructure projects like EV charging networks and smart grids.

Beliefs:
- We believe that economic growth and environmental protection are not mutually exclusive.
- We believe that a just transition must protect the livelihoods of workers in legacy industries.
- We believe that public participation is critical for the success of any national strategy.

Ideal World:
- Thailand is a regional leader in green technology and innovation.
- Citizens enjoy a higher quality of life with cleaner air and water.
- The economy is resilient, competitive, and powered by clean energy.`,
};


interface PolicyAdvisorPageProps {
    addReportToKnowledgeBase: (result: AnalysisResult, prompt: string) => void;
    initialPrompt?: string;
    initialMode?: 'intelligence' | 'deconstruct';
    savedReports: SavedReport[];
    isApiReady: boolean;
    onDeeperSearch: (topic: string) => void;
    isSearchingDeeper: boolean;
}

const PolicyAdvisorPage: React.FC<PolicyAdvisorPageProps> = ({ addReportToKnowledgeBase, initialPrompt, initialMode, savedReports, isApiReady, onDeeperSearch, isSearchingDeeper }) => {
  const [analysisMode, setAnalysisMode] = useState<'intelligence' | 'deconstruct'>('intelligence');
  const [language, setLanguage] = useState<'en' | 'th'>('th');
  const [inputText, setInputText] = useState('');
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const engineConfig = analysisMode === 'intelligence' ? intelligenceConfig : deconstructConfig;
  
  useEffect(() => {
    // Set example text when mode changes, but not if there's an initial prompt being loaded
    if (!initialPrompt || analysisMode !== initialMode) {
        setInputText(engineConfig.exampleText);
    }
  }, [analysisMode]);

  useEffect(() => {
    if (initialMode) {
        setAnalysisMode(initialMode);
    }
    if (initialPrompt) {
        setInputText(initialPrompt);
    } else if (!initialMode){
        // Only set example text if no navigation state is present
        setInputText(intelligenceConfig.exampleText);
    }
  }, [initialPrompt, initialMode]);

  const handleAnalyzeClick = useCallback(async () => {
    if (!inputText || !isApiReady) {
      if (!isApiReady) {
          setError("API Key ยังไม่ได้ตั้งค่า กรุณาใส่คีย์เพื่อดำเนินการต่อ");
      } else {
          setError("กรุณาป้อนหัวข้อที่จะวิเคราะห์");
      }
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setCurrentPrompt(inputText);

    try {
        if (analysisMode === 'intelligence') {
            const result = await generatePolicyIntelligenceBrief(inputText, language);
            const newAnalysisResult: AnalysisResult = { type: 'comprehensive', data: result };
            setAnalysisResult(newAnalysisResult);
        } else {
            const result = await generatePlan(inputText);
            const newAnalysisResult: AnalysisResult = { type: 'plan', data: result };
            setAnalysisResult(newAnalysisResult);
        }
    } catch (e) {
      console.error("Failed to get or parse analysis:", e);
      if (e instanceof Error) {
        setError(`เกิดข้อผิดพลาด: ${e.message} กรุณาตรวจสอบคอนโซลสำหรับรายละเอียด`);
      } else {
        setError("เกิดข้อผิดพลาดที่ไม่รู้จักระหว่างการวิเคราะห์ AI อาจส่งคืนรูปแบบที่ไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง");
      }
    } finally {
      setIsLoading(false);
    }
  }, [inputText, language, analysisMode, isApiReady]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        
        if (selectedFile.type.startsWith('text/') || selectedFile.name.endsWith('.md')) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const fileContent = event.target?.result as string;
                setInputText(fileContent);
                setError(null);
            };
            reader.onerror = () => {
                setError(`เกิดข้อผิดพลาดในการอ่านไฟล์: ${selectedFile.name}`);
                setInputText('');
            }
            reader.readAsText(selectedFile);
        } else {
            setInputText(`ไฟล์ที่เลือก: ${selectedFile.name}`);
            setError("การแสดงตัวอย่างเนื้อหาไฟล์ใช้ได้กับไฟล์ข้อความ (.txt, .md) เท่านั้น สำหรับไฟล์ประเภทอื่น กรุณาอธิบายการวิเคราะห์ที่ต้องการในช่องข้อความ");
        }
    }
    e.target.value = '';
  };

  const isAlreadySaved = analysisResult && savedReports.some(r => r.originalPrompt === currentPrompt && r.result.type === analysisResult.type);
  
  const getResultTitle = (result: AnalysisResult) => {
    if (result.type === 'comprehensive') return result.data.title || "บทสรุปข่าวกรองนโยบาย";
    if (result.type === 'plan') return `แผนกลยุทธ์ที่วิเคราะห์แล้ว: ${result.data.scope}`;
    return "ผลการวิเคราะห์";
  }

  return (
    <>
      <div className="bg-[#2a2f34] p-6 sm:p-8 rounded-xl shadow-2xl border-t-4 border-[#F58220]">
        
        <div className="mb-6 flex flex-col md:flex-row items-center justify-between gap-y-5">
             <div className="flex bg-zinc-700 p-1 rounded-lg">
                <button onClick={() => setAnalysisMode('intelligence')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${analysisMode === 'intelligence' ? 'bg-[#F58220] text-gray-900 shadow-md' : 'text-gray-300 hover:bg-zinc-600'}`}>
                    สร้างบทสรุปข่าวกรอง
                </button>
                <button onClick={() => setAnalysisMode('deconstruct')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${analysisMode === 'deconstruct' ? 'bg-[#F58220] text-gray-900 shadow-md' : 'text-gray-300 hover:bg-zinc-600'}`}>
                    วิเคราะห์แผนกลยุทธ์
                </button>
            </div>
             {analysisMode === 'intelligence' && (
                <div className="flex flex-col items-center gap-2">
                    <label className="text-sm font-medium text-gray-300">ภาษาของรายงาน</label>
                    <LanguageToggle language={language} setLanguage={setLanguage} disabled={isLoading} />
                </div>
             )}
        </div>

        <h2 className="text-2xl font-bold text-white mb-1">{engineConfig.title}</h2>
        <p className="text-gray-400 mb-6 min-h-[40px]">{engineConfig.description}</p>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="text-input" className="block text-sm font-medium text-gray-300 mb-1">{engineConfig.promptLabel}</label>
            <textarea
              id="text-input"
              rows={12}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading || !isApiReady}
              className="w-full bg-[#212529] border border-gray-600 rounded-lg p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-shadow disabled:opacity-50"
              placeholder={engineConfig.promptPlaceholder}
            />
          </div>
           <div className="flex items-center space-x-4 text-gray-400">
              <hr className="flex-grow border-t border-gray-600"/>
              <span>หรือ</span>
              <hr className="flex-grow border-t border-gray-600"/>
          </div>
           <div>
            <label htmlFor="file-upload" className="block text-sm font-medium text-gray-300 mb-1">อัปโหลดไฟล์ (ไม่บังคับ)</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
              <div className="space-y-1 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <div className="flex text-sm text-gray-400">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-[#2a2f34] rounded-md font-medium text-[#F58220] hover:text-orange-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-[#2a2f34] focus-within:ring-orange-500">
                    <span>อัปโหลดไฟล์</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} disabled={isLoading || !isApiReady} />
                  </label>
                  <p className="pl-1">หรือลากและวาง</p>
                </div>
                { file ? <p className="text-xs text-gray-300">{file.name}</p> : <p className="text-xs text-gray-500">ไฟล์ข้อความใดก็ได้</p> }
              </div>
            </div>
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

      {isLoading && !analysisResult && (
        <div className="text-center py-10">
          <LoadingSpinner className="w-10 h-10 mx-auto text-[#F58220]" />
          <p className="mt-4 text-lg text-gray-300 animate-pulse">กำลังเรียกใช้งาน AI... อาจใช้เวลาสักครู่</p>
        </div>
      )}

      {analysisResult && (
         <div className="mt-8 space-y-12">
            <div>
               <div className="flex justify-between items-center mb-2 pb-2 border-b-2 border-gray-700">
                   <h2 className="text-2xl font-bold text-white truncate">
                       <span className="text-[#F58220]">{getResultTitle(analysisResult)}</span>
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
                                title="เพิ่มรายงานนี้ไปยังศูนย์ความรู้"
                                className="flex items-center space-x-2 bg-blue-600/80 text-white px-3 py-1.5 rounded-lg hover:bg-blue-500/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2a2f34] focus:ring-blue-400"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                                </svg>
                                <span className="text-sm font-medium">บันทึก</span>
                            </button>
                        )}
                        <ExportButton result={analysisResult} prompt={currentPrompt} />
                    </div>
               </div>
               {analysisResult.type === 'comprehensive' && <ComprehensiveReportDisplay report={analysisResult.data} topic={currentPrompt} addReportToKnowledgeBase={addReportToKnowledgeBase} />}
               {analysisResult.type === 'plan' && <PlanDisplay report={analysisResult.data} />}
            </div>
         </div>
      )}
    </>
  );
};

export default PolicyAdvisorPage;

import React, { useState, useCallback, useEffect } from 'react';
import { generatePlan } from '../services/geminiService';
import type { AnalysisResult, SavedReport } from '../types';
import PlanDisplay from './PlanDisplay';
import ExportButton from './ExportButton';
import LoadingSpinner from './icons/LoadingSpinner';
import SubstrateIcon from './icons/SubstrateIcon';
import CheckIcon from './icons/CheckIcon';

const engineConfig = {
    title: "Substrate Framework Engine",
    description: "Deconstruct a strategic document, mission statement, or political manifesto into its core, interconnected components (Challenges, Goals, Strategies, Beliefs) using the Substrate framework.",
    buttonText: "Deconstruct Plan",
    promptLabel: "Paste your strategic document below",
    promptPlaceholder: "e.g., A 10-year plan for national energy independence...",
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


interface SubstrateFrameworkPageProps {
    addReportToKnowledgeBase: (result: AnalysisResult, prompt: string) => void;
    initialPrompt?: string;
    savedReports: SavedReport[];
}

const SubstrateFrameworkPage: React.FC<SubstrateFrameworkPageProps> = ({ addReportToKnowledgeBase, initialPrompt, savedReports }) => {
  const [inputText, setInputText] = useState(engineConfig.exampleText);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialPrompt) {
        setInputText(initialPrompt);
    } else {
        setInputText(engineConfig.exampleText);
    }
  }, [initialPrompt]);

  const handleAnalyzeClick = useCallback(async () => {
    if (!inputText) {
      setError("Please provide a document to deconstruct.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setCurrentPrompt(inputText);

    try {
        const result = await generatePlan(inputText);
        const newAnalysisResult: AnalysisResult = { type: 'plan', data: result };
        setAnalysisResult(newAnalysisResult);
    } catch (e) {
      console.error("Failed to generate plan:", e);
      if (e instanceof Error) {
        setError(`An error occurred: ${e.message}. Please check the console for details.`);
      } else {
        setError("An unknown error occurred during plan generation.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [inputText]);

  const isAlreadySaved = analysisResult && savedReports.some(r => r.originalPrompt === currentPrompt && r.result.type === analysisResult.type);

  return (
    <>
      <div className="bg-[#2a2f34] p-6 sm:p-8 rounded-xl shadow-2xl">
        <div className="flex items-start gap-4 mb-1">
            <SubstrateIcon className="w-8 h-8 text-[#F58220] flex-shrink-0 mt-1" />
            <h2 className="text-2xl font-bold text-white">{engineConfig.title}</h2>
        </div>
        <p className="text-gray-400 mb-6 ml-12">{engineConfig.description}</p>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="text-input" className="block text-sm font-medium text-gray-300 mb-1">{engineConfig.promptLabel}</label>
            <textarea
              id="text-input"
              rows={12}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
              className="w-full bg-[#212529] border border-gray-600 rounded-lg p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-shadow disabled:opacity-50 font-mono text-sm"
              placeholder={engineConfig.promptPlaceholder}
            />
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={handleAnalyzeClick}
            disabled={isLoading || !inputText}
            className="w-full flex items-center justify-center bg-[#F58220] text-[#212529] font-bold py-3 px-4 rounded-lg hover:bg-orange-500 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-orange-500/50 disabled:bg-gray-500 disabled:cursor-not-allowed"
          >
            {isLoading ? <LoadingSpinner className="w-6 h-6" /> : engineConfig.buttonText}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6 bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {isLoading && !analysisResult && (
        <div className="text-center py-10">
          <LoadingSpinner className="w-10 h-10 mx-auto text-[#F58220]" />
          <p className="mt-4 text-lg text-gray-300 animate-pulse">Deconstructing document into Substrate components...</p>
        </div>
      )}

      {analysisResult && analysisResult.type === 'plan' && (
         <div className="mt-8 space-y-12">
            <div>
               <div className="flex justify-between items-center mb-2 pb-2 border-b-2 border-gray-700">
                   <h2 className="text-2xl font-bold text-white">
                       Deconstructed Plan: <span className="text-[#F58220]">{analysisResult.data.scope}</span>
                   </h2>
                   <div className="flex items-center space-x-3">
                        {isAlreadySaved ? (
                            <div className="flex items-center space-x-1.5 text-green-400">
                                <CheckIcon className="w-5 h-5" />
                                <span className="text-sm font-medium">Saved</span>
                            </div>
                        ) : (
                            <button
                                onClick={() => addReportToKnowledgeBase(analysisResult, currentPrompt)}
                                title="Add this report to the Knowledge Base"
                                className="flex items-center space-x-2 bg-blue-600/80 text-white px-3 py-1.5 rounded-lg hover:bg-blue-500/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2a2f34] focus:ring-blue-400"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                                </svg>
                                <span className="text-sm font-medium">Save</span>
                            </button>
                        )}
                        <ExportButton result={analysisResult} prompt={currentPrompt} />
                    </div>
               </div>
               <PlanDisplay report={analysisResult.data} />
            </div>
         </div>
      )}
    </>
  );
};

export default SubstrateFrameworkPage;
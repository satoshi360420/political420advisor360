
import React, { useState, useEffect } from 'react';
import type { SavedReport, AnalysisResult } from '../types';

import PolicyAdvisorTool from './tools/PolicyAdvisorTool';
import CyberIntelTool from './tools/CyberIntelTool';
import FileAnalysisTool from './tools/FileAnalysisTool';
import SettingsTool from './tools/SettingsTool';

// FIX: Removed 'settings' tool as API key is now handled by environment variables.
type ActiveTool = 'policy' | 'cyber';

interface ToolsPageProps {
  savedReports: SavedReport[];
  isApiReady: boolean;
  onDeeperSearch: (topic: string) => void;
  isSearchingDeeper: boolean;
  addReportToKnowledgeBase: (result: AnalysisResult, prompt: string) => void;
  initialNavigationState: { tool: ActiveTool; prompt: string } | null;
  onNavigationConsumed: () => void;
  // FIX: Removed props related to API key management from the UI.
}

const ToolsPage: React.FC<ToolsPageProps> = (props) => {
    const { initialNavigationState, onNavigationConsumed, ...toolProps } = props;
    const [activeTool, setActiveTool] = useState<ActiveTool>('policy');
    const [initialPrompt, setInitialPrompt] = useState<string | undefined>(undefined);

    useEffect(() => {
        if (initialNavigationState) {
            setActiveTool(initialNavigationState.tool);
            setInitialPrompt(initialNavigationState.prompt);
            // Signal back to App.tsx that the navigation state has been consumed
            onNavigationConsumed(); 
        }
    }, [initialNavigationState, onNavigationConsumed]);
    
    // Clear initialPrompt after the respective tool has mounted and used it
    useEffect(() => {
        if(initialPrompt) {
            const timer = setTimeout(() => setInitialPrompt(undefined), 100);
            return () => clearTimeout(timer);
        }
    }, [initialPrompt, activeTool]);


    // FIX: Removed 'settings' tool as API key is now handled by environment variables.
    const tools: { id: ActiveTool; name: string; component: React.ReactNode }[] = [
        { id: 'policy', name: 'วิเคราะห์นโยบาย', component: <PolicyAdvisorTool {...toolProps} initialPrompt={activeTool === 'policy' ? initialPrompt : undefined} /> },
        { id: 'cyber', name: 'ข่าวกรองไซเบอร์', component: <CyberIntelTool {...toolProps} initialPrompt={activeTool === 'cyber' ? initialPrompt : undefined} /> },
    ];

    return (
        <div>
            <div className="mb-6 bg-[#2a2f34] p-2 rounded-xl shadow-lg inline-flex items-center gap-2">
                {tools.map(tool => (
                    <button
                        key={tool.id}
                        onClick={() => setActiveTool(tool.id)}
                        className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2a2f34] focus:ring-orange-400
                        ${activeTool === tool.id ? 'bg-[#F58220] text-gray-900 shadow-md' : 'text-gray-300 hover:bg-zinc-700/50'}`}
                    >
                        {tool.name}
                    </button>
                ))}
            </div>
            <div>
                {tools.find(tool => tool.id === activeTool)?.component}
            </div>
        </div>
    );
};

export default ToolsPage;

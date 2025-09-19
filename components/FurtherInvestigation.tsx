
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { runDeeperSearch, getFurtherInvestigation } from '../services/geminiService';
import type { InvestigationContext, ChatMessage, AgentReport, AnalysisResult } from '../types';
import LoadingSpinner from './icons/LoadingSpinner';

interface FurtherInvestigationProps {
    context: InvestigationContext;
    topic: string;
    addReportToKnowledgeBase?: (result: AnalysisResult, prompt: string) => void;
}

const FurtherInvestigation: React.FC<FurtherInvestigationProps> = ({ context, topic, addReportToKnowledgeBase }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    
    const [initialSearchState, setInitialSearchState] = useState<{
        status: 'idle' | 'loading' | 'success' | 'error',
        report: AgentReport | null,
        error: string | null
    }>({ status: 'idle', report: null, error: null });

    useEffect(() => {
        const performInitialSearch = async () => {
            if (!topic) return;
            setInitialSearchState({ status: 'loading', report: null, error: null });
            try {
                const searchPrompt = `Provide a detailed follow-up report on: "${topic}"`;
                const result = await runDeeperSearch(searchPrompt);
                setInitialSearchState({ status: 'success', report: result, error: null });

                // Automatically save the report if the function is provided
                if (addReportToKnowledgeBase) {
                    const newReportResult: AnalysisResult = {
                        type: 'agent_report',
                        data: result
                    };
                    const newReportPrompt = `Deep Search: ${topic}`;
                    addReportToKnowledgeBase(newReportResult, newReportPrompt);
                }
            } catch (e) {
                const errorMsg = e instanceof Error ? e.message : "An unknown error occurred.";
                setInitialSearchState({ status: 'error', report: null, error: errorMsg });
            }
        };
        performInitialSearch();
    }, [topic, addReportToKnowledgeBase]);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = useCallback(async () => {
        if (!input.trim() || isLoading) return;

        const newUserMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            role: 'user',
            text: input,
        };
        setMessages(prev => [...prev, newUserMessage]);
        setInput('');
        setIsLoading(true);
        setError(null);
        
        const newModelMessage: ChatMessage = {
            id: `model-${Date.now()}`,
            role: 'model',
            text: '',
        };
        setMessages(prev => [...prev, newModelMessage]);

        try {
            const stream = await getFurtherInvestigation(context, [...messages, newUserMessage], input);
            let text = '';
            for await (const chunk of stream) {
                text += chunk.text;
                setMessages(prev => prev.map(msg => 
                    msg.id === newModelMessage.id ? { ...msg, text } : msg
                ));
            }
        } catch (e) {
            console.error("Error during further investigation chat:", e);
            const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
            setError(`Sorry, an error occurred: ${errorMessage}`);
            setMessages(prev => prev.filter(msg => msg.id !== newModelMessage.id));
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading, context, messages]);
    
    return (
        <div className="my-4 p-3 border border-gray-600 rounded-lg bg-zinc-900/70">
            <h3 className="text-md font-semibold text-orange-300 mb-2">Further Investigation (สืบค้นเพิ่มเติม)</h3>
            
            <div className="mb-3">
                {initialSearchState.status === 'loading' && (
                    <div className="text-center p-4 bg-zinc-800 rounded-md">
                        <LoadingSpinner className="w-6 h-6 mx-auto text-orange-400" />
                        <p className="text-sm text-gray-400 mt-2 animate-pulse">กำลังขุดข้อมูลเชิงลึก...</p>
                    </div>
                )}
                {initialSearchState.status === 'error' && (
                     <div className="p-2 bg-red-900/50 text-red-300 rounded-md text-sm">
                        <strong>Error digging deeper:</strong> {initialSearchState.error}
                    </div>
                )}
                {initialSearchState.status === 'success' && initialSearchState.report && (
                    <div className="bg-zinc-800 p-2 rounded-md max-h-48 overflow-y-auto text-sm">
                        <h4 className="font-semibold text-gray-200">รายงานผลการสืบค้นเชิงลึกเบื้องต้น:</h4>
                        <pre className="whitespace-pre-wrap text-gray-300 mt-1 font-sans">
                            {initialSearchState.report.report}
                        </pre>
                         {initialSearchState.report.sources && initialSearchState.report.sources.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-zinc-700">
                                <h5 className="font-semibold text-gray-400 text-xs">แหล่งข้อมูลที่พบ:</h5>
                                <ul className="text-xs space-y-1 mt-1">
                                    {initialSearchState.report.sources.map((s, i) => (
                                        <li key={i}>
                                            <a href={s.uri} target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline truncate block">{s.title || s.uri}</a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <label className="block text-xs font-medium text-gray-400 mb-1">ถามคำถามเพิ่มเติมเกี่ยวกับรายงานฉบับดั้งเดิม:</label>
            <div 
                ref={chatContainerRef}
                className="h-48 overflow-y-auto p-3 space-y-4 bg-zinc-800 rounded-md mb-3"
            >
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xl px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-orange-500 text-white' : 'bg-gray-600 text-gray-200'}`}>
                           <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                           {msg.role === 'model' && isLoading && msg.text === '' && <LoadingSpinner className="w-4 h-4" />}
                        </div>
                    </div>
                ))}
                 {isLoading && messages[messages.length-1]?.role !== 'model' && (
                     <div className="flex justify-start">
                        <div className="max-w-xl px-4 py-2 rounded-lg bg-gray-600 text-gray-200">
                           <LoadingSpinner className="w-4 h-4" />
                        </div>
                    </div>
                 )}
            </div>
            {error && <p className="text-sm text-red-400 mb-2">{error}</p>}
            <div className="flex space-x-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="ถามคำถามเกี่ยวกับรายงานนี้..."
                    disabled={isLoading}
                    className="flex-grow bg-[#212529] border border-gray-600 rounded-lg p-2 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F58220] disabled:opacity-50"
                />
                <button
                    onClick={handleSend}
                    disabled={isLoading || !input.trim()}
                    className="bg-[#F58220] text-[#212529] font-bold px-4 rounded-lg hover:bg-orange-500 transition-all duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-orange-500/20 hover:scale-105 transform"
                >
                    {isLoading ? <LoadingSpinner className="w-5 h-5"/> : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                           <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009.023 16h1.954a1 1 0 00.849-1.467l5-10.857a1 1 0 00-1.25-1.428l-5-1.667z" />
                        </svg>
                    )}
                </button>
            </div>
        </div>
    );
};

export default FurtherInvestigation;
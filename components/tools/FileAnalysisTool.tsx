
import React, { useState, useCallback } from 'react';
import { applyPattern } from '../../services/geminiService';
import type { PatternResult } from '../../types';
import LoadingSpinner from '../icons/LoadingSpinner';

interface FileAnalysisToolProps { 
    isApiReady: boolean;
}

const FileAnalysisTool: React.FC<FileAnalysisToolProps> = ({ isApiReady }) => {
    // State to hold the selected file, initialized to null.
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    // State to track the analysis process.
    const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
    // State to hold the analysis result from the AI.
    const [analysisResult, setAnalysisResult] = useState<PatternResult | null>(null);
    // State to hold any error messages.
    const [error, setError] = useState<string | null>(null);

    // This function is triggered when a user selects a file.
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        // The selected files are in `event.target.files`. We take the first one.
        if (event.target.files && event.target.files.length > 0) {
            setSelectedFile(event.target.files[0]);
            // Reset state for a new analysis.
            setStatus('idle');
            setAnalysisResult(null);
            setError(null);
        }
    };

    // This function handles the file processing and AI analysis.
    const handleAnalyze = useCallback(async () => {
        if (!selectedFile) {
            setError("กรุณาเลือกไฟล์ก่อน");
            return;
        }
        if (!isApiReady) {
            setError("API Key ยังไม่ได้ตั้งค่า กรุณาไปที่หน้า 'ตั้งค่า'");
            return;
        }

        // Update UI to show processing state.
        setStatus('processing');
        setError(null);
        setAnalysisResult(null);

        // FileReader reads the file content directly in the browser.
        const reader = new FileReader();

        reader.onload = async (event) => {
            const fileContent = event.target?.result as string;
            if (!fileContent) {
                setError("ไม่สามารถอ่านเนื้อหาไฟล์ได้");
                setStatus('error');
                return;
            }

            // Create a prompt for the Gemini API.
            const prompt = `Please analyze the following document content and provide a concise summary of its key points.\n\n--- DOCUMENT CONTENT ---\n${fileContent}`;

            try {
                // Call the geminiService to get the analysis.
                const result = await applyPattern(prompt);
                setAnalysisResult(result);
                setStatus('success');
            } catch (e) {
                const errorMsg = e instanceof Error ? e.message : "เกิดข้อผิดพลาดที่ไม่รู้จัก";
                setError(`การวิเคราะห์ล้มเหลว: ${errorMsg}`);
                setStatus('error');
            }
        };

        reader.onerror = () => {
            setError(`เกิดข้อผิดพลาดในการอ่านไฟล์: ${selectedFile.name}`);
            setStatus('error');
        };
        
        // Start reading the file as text.
        reader.readAsText(selectedFile);

    }, [selectedFile, isApiReady]);

    return (
        <div>
            <div className="bg-[#2a2f34] p-6 sm:p-8 rounded-xl shadow-2xl border-t-4 border-[#F58220]">
                <h2 className="text-2xl font-bold text-white mb-1">เครื่องมือวิเคราะห์ไฟล์ด่วน</h2>
                <p className="text-gray-400 mb-6">
                    อัปโหลดไฟล์ (.txt, .md, etc.) เพื่อให้ AI วิเคราะห์และสรุปประเด็นสำคัญ เนื้อหาไฟล์จะถูกประมวลผลในเบราว์เซอร์ของคุณและส่งไปยัง AI โดยตรง
                </p>
                
                {/* File input element with custom styling */}
                <input 
                    type="file" 
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-600/80 file:text-white hover:file:bg-orange-500/90 cursor-pointer"
                />

                {/* Show the name of the selected file */}
                {selectedFile && (
                    <div className="mt-4 text-gray-300 bg-zinc-800 p-3 rounded-lg">
                        <p>ไฟล์ที่เลือก: <span className="font-medium text-white">{selectedFile.name}</span></p>
                    </div>
                )}
                
                <button
                    onClick={handleAnalyze}
                    disabled={!selectedFile || status === 'processing' || !isApiReady}
                    className="mt-6 w-full flex items-center justify-center bg-[#F58220] text-[#212529] font-bold py-3 px-4 rounded-lg hover:bg-orange-500 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-orange-500/50 disabled:bg-gray-500 disabled:cursor-not-allowed"
                >
                    {status === 'processing' ? <LoadingSpinner /> : !isApiReady ? "จำเป็นต้องใช้ API Key" : 'วิเคราะห์ไฟล์'}
                </button>
            </div>

            {/* Display error messages */}
            {error && (
                <div className="mt-6 bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg" role="alert">
                  <strong className="font-bold">ข้อผิดพลาด: </strong>
                  <span className="block sm:inline">{error}</span>
                </div>
            )}

            {/* Display loading indicator during processing */}
            {status === 'processing' && (
                 <div className="text-center py-10">
                    <LoadingSpinner className="w-10 h-10 mx-auto text-[#F58220]" />
                    <p className="mt-4 text-lg text-gray-300 animate-pulse">กำลังวิเคราะห์เนื้อหาไฟล์...</p>
                </div>
            )}

            {/* Display analysis results */}
            {status === 'success' && analysisResult && (
                <div className="mt-8 bg-[#2a2f34] p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-bold text-[#F58220] mb-4">{analysisResult.patternTitle}</h3>
                    <pre className="whitespace-pre-wrap break-words bg-zinc-800 p-4 rounded-lg font-['Kanit'] text-base leading-relaxed">
                        {analysisResult.output}
                    </pre>
                </div>
            )}
        </div>
    );
};

export default FileAnalysisTool;

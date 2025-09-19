import React, { useState, useCallback } from 'react';
import { applyPattern } from '../services/geminiService';
import type { PatternResult, SavedReport, AnalysisResult } from '../types';
import LoadingSpinner from './icons/LoadingSpinner';
import CheckIcon from './icons/CheckIcon';

interface FileUploadPageProps {
    isApiReady: boolean;
    addReportToKnowledgeBase: (result: AnalysisResult, prompt: string) => void;
    savedReports: SavedReport[];
}

const FileUploadPage: React.FC<FileUploadPageProps> = ({ isApiReady, addReportToKnowledgeBase, savedReports }) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
    const [analysisResult, setAnalysisResult] = useState<PatternResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileSelect = (file: File | null) => {
        if (file) {
            setSelectedFile(file);
            setStatus('idle');
            setAnalysisResult(null);
            setError(null);
        }
    };

    const handleFileRemove = () => {
        setSelectedFile(null);
        setStatus('idle');
        setAnalysisResult(null);
        setError(null);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        handleFileSelect(event.target.files?.[0] || null);
        event.target.value = ''; // Allow re-uploading the same file
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        handleFileSelect(e.dataTransfer.files?.[0] || null);
    };

    const handleAnalyze = useCallback(async () => {
        if (!selectedFile) {
            setError("กรุณาเลือกไฟล์ก่อน");
            return;
        }
        if (!isApiReady) {
            setError("API Key ยังไม่ได้ตั้งค่า กรุณาไปที่หน้า 'ตั้งค่า'");
            return;
        }

        setStatus('processing');
        setError(null);
        setAnalysisResult(null);

        const reader = new FileReader();

        reader.onload = async (event) => {
            const fileContent = event.target?.result as string;
            if (!fileContent) {
                setError("ไม่สามารถอ่านเนื้อหาไฟล์ได้");
                setStatus('error');
                return;
            }

            const prompt = `Please analyze the following document content and provide a concise summary of its key points.\n\n--- DOCUMENT CONTENT ---\n${fileContent}`;

            try {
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
        
        reader.readAsText(selectedFile);

    }, [selectedFile, isApiReady]);
    
    const currentPrompt = selectedFile ? `File Analysis: ${selectedFile.name}` : '';
    const isAlreadySaved = analysisResult && savedReports.some(r => r.originalPrompt === currentPrompt && r.result.type === 'pattern');

    const handleSave = () => {
        if (!analysisResult || !selectedFile) return;
        const resultToSave: AnalysisResult = {
            type: 'pattern',
            data: analysisResult
        };
        addReportToKnowledgeBase(resultToSave, currentPrompt);
    };
    
    const dropzoneContent = () => {
        if (status === 'processing') {
            return (
                <div className="text-center">
                    <LoadingSpinner className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-400">กำลังวิเคราะห์ไฟล์...</p>
                    <p className="text-xs text-gray-500">{selectedFile?.name}</p>
                </div>
            );
        }
    
        if (selectedFile) {
            return (
                 <div className="text-center">
                    <CheckIcon className="mx-auto h-12 w-12 text-green-500" />
                    <p className="mt-2 text-sm font-medium text-gray-200">ไฟล์พร้อมสำหรับการวิเคราะห์</p>
                    <p className="text-xs text-gray-400">{selectedFile.name}</p>
                     <button onClick={handleFileRemove} className="mt-2 text-xs text-red-400 hover:text-red-300 underline">ลบไฟล์</button>
                </div>
            );
        }
        
        return (
            <div className="space-y-1 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <div className="flex text-sm text-gray-400">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-[#2a2f34] rounded-md font-medium text-[#F58220] hover:text-orange-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-[#2a2f34] focus-within:ring-orange-500">
                    <span>อัปโหลดไฟล์</span>
                    {/* FIX: Removed redundant status check that caused a TypeScript error. Due to type narrowing, 'status' can never be 'processing' in this code path, so the check was unnecessary and flagged as an error. */}
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} disabled={!isApiReady} />
                  </label>
                  <p className="pl-1">หรือลากและวาง</p>
                </div>
                <p className="text-xs text-gray-500">ไฟล์ข้อความใดก็ได้</p>
            </div>
        );
    };

    // FIX: Replaced complex conditional styling with an object lookup.
    // This avoids potential TypeScript errors from incorrect type narrowing and simplifies the logic for applying styles based on component state.
    const statusClasses = {
        idle: selectedFile ? 'border-green-500' : '',
        processing: 'border-orange-500',
        success: '',
        error: '',
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-[#2a2f34] p-6 sm:p-8 rounded-xl shadow-2xl">
                <h2 className="text-2xl font-bold text-white mb-1">เครื่องมือวิเคราะห์ไฟล์ด่วน</h2>
                <p className="text-gray-400 mb-6">
                    อัปโหลดไฟล์ (.txt, .md, etc.) เพื่อให้ AI วิเคราะห์และสรุปประเด็นสำคัญ เนื้อหาไฟล์จะถูกประมวลผลในเบราว์เซอร์ของคุณและส่งไปยัง AI โดยตรง
                </p>
                
                <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`mt-1 flex flex-col justify-center items-center px-6 py-10 border-2 border-gray-600 border-dashed rounded-md transition-colors duration-200 ${
                        isDragging ? 'border-orange-500 bg-zinc-800' : statusClasses[status]
                    }`}
                >
                   {dropzoneContent()}
                </div>
                
                <button
                    onClick={handleAnalyze}
                    disabled={!selectedFile || status === 'processing' || !isApiReady}
                    className="mt-6 w-full flex items-center justify-center bg-[#F58220] text-[#212529] font-bold py-3 px-4 rounded-lg hover:bg-orange-500 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-orange-500/50 disabled:bg-gray-500 disabled:cursor-not-allowed"
                >
                    {status === 'processing' ? <LoadingSpinner /> : !isApiReady ? "จำเป็นต้องใช้ API Key" : 'วิเคราะห์ไฟล์'}
                </button>
            </div>

            {error && (
                <div className="mt-6 bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg" role="alert">
                  <strong className="font-bold">ข้อผิดพลาด: </strong>
                  <span className="block sm:inline">{error}</span>
                </div>
            )}

            {status === 'success' && analysisResult && (
                <div className="mt-8 bg-[#2a2f34] p-6 rounded-xl shadow-lg">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-[#F58220]">{analysisResult.patternTitle}</h3>
                        {isAlreadySaved ? (
                            <div className="flex items-center space-x-1.5 text-green-400">
                                <CheckIcon className="w-5 h-5" />
                                <span className="text-sm font-medium">บันทึกแล้ว</span>
                            </div>
                        ) : (
                            <button
                                onClick={handleSave}
                                title="เพิ่มรายงานนี้ไปยังคลังความรู้"
                                className="flex items-center space-x-2 bg-blue-600/80 text-white px-3 py-1.5 rounded-lg hover:bg-blue-500/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2a2f34] focus:ring-blue-400"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                                </svg>
                                <span className="text-sm font-medium">บันทึกลงคลังความรู้</span>
                            </button>
                        )}
                    </div>
                    <pre className="whitespace-pre-wrap break-words bg-zinc-800 p-4 rounded-lg font-['Kanit'] text-base leading-relaxed">
                        {analysisResult.output}
                    </pre>
                </div>
            )}
        </div>
    );
};

export default FileUploadPage;
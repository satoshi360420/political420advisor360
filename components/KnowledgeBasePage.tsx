import React, { useState, useEffect, useMemo } from 'react';
import type { SavedReport, AnalysisResult, Comment } from '../types';
import ComprehensiveReportDisplay from './reports/ComprehensiveReportDisplay';
import DossierDisplay from './reports/DossierDisplay';
import BriefingDisplay from './reports/BriefingDisplay';
import PlanDisplay from './reports/PlanDisplay';
import ProcurementReportDisplay from './reports/ProcurementReportDisplay';
import AgentReportDisplay from './reports/AgentReportDisplay';
import PatternDisplay from './PatternDisplay';
import ExportButton from './ExportButton';
import LoadingSpinner from './icons/LoadingSpinner';
import ConfirmationModal from './ConfirmationModal';
import TrashIcon from './icons/TrashIcon';
import ReportActionsAndComments from './new/ReportActionsAndComments';

interface KnowledgeBasePageProps {
    reports: SavedReport[];
    onUseAsBase: (report: SavedReport) => void;
    setActiveTab: (tab: string) => void;
    onDeeperSearch: (topic: string) => void;
    isSearchingDeeper: boolean;
    addReportToKnowledgeBase: (result: AnalysisResult, prompt: string) => void;
    addCommentToReport: (reportId: string, text: string) => void;
    deleteReport: (reportId: string) => void;
    initialSelectedReportId?: string | null;
    onViewReportReady?: () => void;
}

type SortKey = 'timestamp' | 'title';
type SortDirection = 'asc' | 'desc';
interface SortConfig {
    key: SortKey;
    direction: SortDirection;
}


const KnowledgeBasePage: React.FC<KnowledgeBasePageProps> = ({ reports, onUseAsBase, setActiveTab, onDeeperSearch, isSearchingDeeper, addReportToKnowledgeBase, addCommentToReport, deleteReport, initialSelectedReportId, onViewReportReady }) => {
    const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
    const [reportToDelete, setReportToDelete] = useState<SavedReport | null>(null);
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'timestamp', direction: 'desc' });
    
    const getReportTitle = (report: SavedReport) => {
        const { result, originalPrompt } = report;
        if (result.type === 'comprehensive') {
            return result.data.title || 'บทสรุปข่าวกรองนโยบาย';
        }
        if (result.type === 'dossier') {
            return result.data.personOfInterest;
        }
        if (result.type === 'briefing') {
            return result.data.topic || 'บทสรุปข่าวกรอง';
        }
        if (result.type === 'plan') {
            return result.data.scope || 'แผนกลยุทธ์ Substrate';
        }
        if (result.type === 'procurement') {
            return result.data.reportTitle || 'การวิเคราะห์การจัดซื้อ';
        }
        if (result.type === 'agent_report') {
            return originalPrompt;
        }
        if (result.type === 'pattern') {
            return result.data.patternTitle || originalPrompt;
        }
        return 'รายงานไม่มีชื่อ';
    }

    const sortedReports = useMemo(() => {
        const sortableReports = [...reports]; // Create a mutable copy
        sortableReports.sort((a, b) => {
            if (sortConfig.key === 'title') {
                const titleA = getReportTitle(a).toLowerCase();
                const titleB = getReportTitle(b).toLowerCase();
                if (titleA < titleB) return sortConfig.direction === 'asc' ? -1 : 1;
                if (titleA > titleB) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            } else { // 'timestamp'
                const timeA = new Date(a.timestamp).getTime();
                const timeB = new Date(b.timestamp).getTime();
                return sortConfig.direction === 'asc' ? timeA - timeB : timeB - timeA;
            }
        });
        return sortableReports;
    }, [reports, sortConfig]);

    useEffect(() => {
        if (initialSelectedReportId && reports.some(r => r.id === initialSelectedReportId)) {
            setSelectedReportId(initialSelectedReportId);
            if(onViewReportReady) {
                onViewReportReady();
            }
        } else if (!selectedReportId && sortedReports.length > 0) {
            // If no report is selected (e.g., on initial load), select the first one from the sorted list.
            setSelectedReportId(sortedReports[0].id);
        }
    }, [initialSelectedReportId, reports, onViewReportReady, sortedReports, selectedReportId]);


    const selectedReport = reports.find(r => r.id === selectedReportId);
    
    const getReportTypeDescription = (result: AnalysisResult) => {
        if (result.type === 'comprehensive') return 'บทสรุปข่าวกรองนโยบาย';
        if (result.type === 'dossier') return 'แฟ้มข้อมูลข่าวกรองไซเบอร์';
        if (result.type === 'briefing') return 'บทสรุปสำหรับรัฐสภา';
        if (result.type === 'plan') return 'แผนกลยุทธ์ Substrate';
        if (result.type === 'procurement') return 'รายงานวิเคราะห์งบประมาณ';
        if (result.type === 'agent_report') return 'รายงานสืบค้นเชิงลึก';
        if (result.type === 'pattern') return 'การวิเคราะห์ไฟล์';
        return 'รายงาน';
    }

    const handleDeleteRequest = (e: React.MouseEvent, report: SavedReport) => {
        e.stopPropagation();
        setReportToDelete(report);
    };

    const handleConfirmDelete = () => {
        if (!reportToDelete) return;

        if (selectedReportId === reportToDelete.id) {
            const currentIndex = sortedReports.findIndex(r => r.id === reportToDelete.id);
            const newReports = sortedReports.filter(r => r.id !== reportToDelete.id);
            const nextReport = newReports[currentIndex] || newReports[currentIndex - 1] || null;
            setSelectedReportId(nextReport ? nextReport.id : null);
        }

        deleteReport(reportToDelete.id);
        setReportToDelete(null); // Close modal
    };
    
    if (reports.length === 0) {
        return (
            <div className="text-center py-16 px-6 bg-[#2a2f34] rounded-xl shadow-lg">
                <svg className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-white">ไม่มีรายงานในศูนย์ความรู้</h3>
                <p className="mt-1 text-sm text-gray-400">สร้างรายงานในแท็บอื่นเพื่อดูที่นี่</p>
            </div>
        );
    }
    
    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Report List */}
                <div className="lg:col-span-1 bg-[#2a2f34] p-4 rounded-xl shadow-2xl h-fit lg:max-h-[80vh] flex flex-col">
                    <h2 className="text-xl font-bold text-white mb-2 border-b border-gray-600 pb-2 flex-shrink-0">รายงานที่บันทึกไว้</h2>
                    
                    <div className="mb-3 flex-shrink-0">
                        <label htmlFor="sort-reports" className="sr-only">เรียงตาม</label>
                        <select
                            id="sort-reports"
                            value={`${sortConfig.key}-${sortConfig.direction}`}
                            onChange={(e) => {
                                const [key, direction] = e.target.value.split('-') as [SortKey, SortDirection];
                                setSortConfig({ key, direction });
                            }}
                            className="block w-full text-base border-gray-600 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md bg-[#212529] text-white p-2"
                        >
                            <option value="timestamp-desc">วันที่: ใหม่สุดไปเก่าสุด</option>
                            <option value="timestamp-asc">วันที่: เก่าสุดไปใหม่สุด</option>
                            <option value="title-asc">ชื่อเรื่อง: A-Z</option>
                            <option value="title-desc">ชื่อเรื่อง: Z-A</option>
                        </select>
                    </div>

                    <ul className="space-y-3 overflow-y-auto">
                        {sortedReports.map(report => (
                            <li key={report.id} className={`w-full rounded-lg transition-colors duration-200 flex items-center justify-between ${selectedReportId === report.id ? 'bg-[#F58220] text-gray-900 shadow-lg' : 'bg-zinc-800 hover:bg-zinc-700 text-white'}`}>
                                <div
                                    onClick={() => setSelectedReportId(report.id)}
                                    className="flex-grow p-3 cursor-pointer"
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedReportId(report.id); }}
                                    aria-label={`ดูรายงาน: ${getReportTitle(report)}`}
                                >
                                    <p className="font-bold truncate" title={getReportTitle(report)}>{getReportTitle(report)}</p>
                                    <div className="flex justify-between items-center text-xs mt-1">
                                        <span className={selectedReportId === report.id ? 'text-gray-800' : 'text-gray-400'}>{getReportTypeDescription(report.result)}</span>
                                        <span className={selectedReportId === report.id ? 'text-gray-800' : 'text-gray-400'}>{new Date(report.timestamp).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={(e) => handleDeleteRequest(e, report)}
                                    className="mr-2 ml-1 p-2 rounded-full hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors flex-shrink-0"
                                    aria-label={`ลบรายงาน: ${getReportTitle(report)}`}
                                    title="ลบรายงาน"
                                >
                                    <TrashIcon className="h-5 w-5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Report Display */}
                <div className="lg:col-span-2">
                    {selectedReport ? (
                        <div className="bg-[#2a2f34] p-0 rounded-xl shadow-2xl overflow-hidden">
                            <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-600 p-4 sm:p-6">
                                <h2 className="text-2xl font-bold text-white truncate" title={getReportTitle(selectedReport)}>
                                    {getReportTitle(selectedReport)}
                                </h2>
                                <div className="flex items-center space-x-3 flex-shrink-0">
                                    <button
                                    onClick={() => onDeeperSearch(selectedReport.originalPrompt.replace('Deep Search: ', ''))}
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
                                    <ExportButton result={selectedReport.result} prompt={selectedReport.originalPrompt} />
                                    <button
                                        onClick={() => onUseAsBase(selectedReport)}
                                        className="flex items-center space-x-2 bg-orange-600/80 text-white px-3 py-1.5 rounded-lg hover:bg-orange-500/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2a2f34] focus:ring-orange-400"
                                        title="ใช้พรอมต์ของรายงานนี้เป็นจุดเริ่มต้นสำหรับการวิเคราะห์ใหม่"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
                                        <span className="text-sm font-medium">ใช้เป็นต้นฉบับ</span>
                                    </button>
                                    <button
                                        onClick={(e) => handleDeleteRequest(e, selectedReport)}
                                        className="p-2 rounded-full bg-red-600/30 text-red-300 hover:bg-red-600/50 hover:text-white transition-colors"
                                        aria-label={`ลบรายงาน: ${getReportTitle(selectedReport)}`}
                                        title="ลบรายงานนี้"
                                    >
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="px-0 sm:px-2 md:px-4 lg:px-6 pb-6">
                                {selectedReport.result.type === 'comprehensive' && <ComprehensiveReportDisplay report={selectedReport.result.data} topic={selectedReport.originalPrompt} addReportToKnowledgeBase={addReportToKnowledgeBase} />}
                                {selectedReport.result.type === 'dossier' && <DossierDisplay report={selectedReport.result.data} topic={selectedReport.originalPrompt} addReportToKnowledgeBase={addReportToKnowledgeBase} />}
                                {selectedReport.result.type === 'briefing' && <BriefingDisplay report={selectedReport.result.data} topic={selectedReport.originalPrompt} isStandaloneView addReportToKnowledgeBase={addReportToKnowledgeBase} />}
                                {selectedReport.result.type === 'plan' && <PlanDisplay report={selectedReport.result.data} />}
                                {selectedReport.result.type === 'procurement' && <ProcurementReportDisplay report={selectedReport.result.data} />}
                                {selectedReport.result.type === 'agent_report' && <AgentReportDisplay report={selectedReport.result.data} />}
                                {selectedReport.result.type === 'pattern' && <PatternDisplay result={selectedReport.result.data} />}
                                <ReportActionsAndComments report={selectedReport} onAddComment={(text) => addCommentToReport(selectedReport.id, text)} />
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full bg-[#2a2f34] p-8 rounded-xl shadow-lg text-center">
                            <div>
                                <svg className="mx-auto h-12 w-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                                <h3 className="mt-2 text-lg font-medium text-white">เลือกรายงาน</h3>
                                <p className="mt-1 text-sm text-gray-400">เลือกรายงานจากรายการเพื่อดูรายละเอียด</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <ConfirmationModal
                show={!!reportToDelete}
                onClose={() => setReportToDelete(null)}
                onConfirm={handleConfirmDelete}
                title="ยืนยันการลบ"
            >
                <p className="text-gray-300">
                    คุณแน่ใจหรือไม่ว่าต้องการลบรายงานนี้อย่างถาวร:
                    <br />
                    <strong className="text-white mt-2 block">"{reportToDelete ? getReportTitle(reportToDelete) : ''}"</strong>
                </p>
                <p className="text-yellow-400/80 mt-4 text-xs">การกระทำนี้ไม่สามารถย้อนกลับได้</p>
            </ConfirmationModal>
        </>
    );
};

export default KnowledgeBasePage;
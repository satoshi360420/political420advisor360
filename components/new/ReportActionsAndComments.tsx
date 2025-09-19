import React, { useState } from 'react';
import type { SavedReport } from '../../types';
import CalendarIcon from './icons/CalendarIcon';
import GoogleDriveIcon from './icons/GoogleDriveIcon';

interface ReportActionsAndCommentsProps {
    report: SavedReport;
    onAddComment: (text: string) => void;
}

const ReportActionsAndComments: React.FC<ReportActionsAndCommentsProps> = ({ report, onAddComment }) => {
    const [newComment, setNewComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setIsSubmitting(true);
        onAddComment(newComment);
        setNewComment('');
        setIsSubmitting(false);
    };
    
    // Mock Google API handlers
    const handleSaveToDrive = () => {
        alert("กำลังเชื่อมต่อกับ Google Drive...\n(นี่เป็นการจำลอง - จะไม่มีการบันทึกไฟล์จริง)");
        // In a real app, you would call the Google Drive API here.
    };
    
    const handleScheduleMeeting = () => {
        alert("กำลังเปิด Google Calendar...\n(นี่เป็นการจำลอง - จะไม่มีการสร้างกิจกรรมจริง)");
        // In a real app, you would call the Google Calendar API here.
    };

    return (
        <div className="mt-8 pt-6 border-t border-gray-700">
            {/* Actions Bar */}
            <div className="bg-[#212529] p-3 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                <h3 className="text-lg font-semibold text-white">เครื่องมือและส่วนเสริม</h3>
                <div className="flex items-center space-x-3">
                    <button
                      onClick={handleSaveToDrive}
                      className="flex items-center space-x-2 bg-blue-600/80 text-white px-3 py-1.5 rounded-lg hover:bg-blue-500/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#212529] focus:ring-blue-400"
                    >
                      <GoogleDriveIcon className="h-5 w-5" />
                      <span className="text-sm font-medium">บันทึกลง Drive</span>
                    </button>
                    <button
                      onClick={handleScheduleMeeting}
                      className="flex items-center space-x-2 bg-green-600/80 text-white px-3 py-1.5 rounded-lg hover:bg-green-500/90 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#212529] focus:ring-green-400"
                    >
                      <CalendarIcon className="h-5 w-5" />
                      <span className="text-sm font-medium">กำหนดการประชุม</span>
                    </button>
                </div>
            </div>

            {/* Comments Section */}
            <div className="mt-6">
                <h3 className="text-lg font-semibold text-white mb-4">การอภิปรายและบันทึกช่วยจำ</h3>
                <div className="space-y-4">
                    {report.comments && report.comments.length > 0 ? (
                        report.comments.map(comment => (
                            <div key={comment.id} className="p-3 bg-zinc-800 rounded-lg">
                                <div className="flex justify-between items-center text-xs text-gray-400 mb-1">
                                    <p className="font-semibold text-orange-300">{comment.author}</p>
                                    <p>{new Date(comment.timestamp).toLocaleString()}</p>
                                </div>
                                <p className="text-sm text-gray-200">{comment.text}</p>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-gray-500 text-center py-4">ยังไม่มีความคิดเห็น</p>
                    )}
                </div>
                <form onSubmit={handleCommentSubmit} className="mt-4 flex items-start space-x-3">
                    <div className="h-8 w-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-300 ring-1 ring-orange-500/50 flex-shrink-0 mt-1">
                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                    </div>
                    <div className="flex-grow">
                        <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            rows={2}
                            className="w-full bg-[#212529] border border-gray-600 rounded-lg p-2 text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-shadow disabled:opacity-50"
                            placeholder="เพิ่มความคิดเห็น..."
                            disabled={isSubmitting}
                        />
                         <button
                            type="submit"
                            disabled={isSubmitting || !newComment.trim()}
                            className="mt-2 bg-[#F58220] text-[#212529] font-bold py-1.5 px-4 rounded-lg text-sm hover:bg-orange-500 transition-all duration-200 disabled:bg-gray-500 disabled:cursor-not-allowed"
                        >
                            ส่ง
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReportActionsAndComments;
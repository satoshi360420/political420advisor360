
import React from 'react';

interface MemoModalProps {
  show: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const MemoModal: React.FC<MemoModalProps> = ({ show, onClose, title, children }) => {
  if (!show) {
    return null;
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="memo-dialog-title"
    >
      <div
        className="bg-[#1e2225] w-full max-w-2xl h-[80vh] flex flex-col rounded-xl shadow-2xl border border-gray-700"
        onClick={(e) => e.stopPropagation()}
        role="document"
      >
        <div className="p-4 border-b border-gray-700 flex-shrink-0">
          <h2 id="memo-dialog-title" className="text-lg font-bold text-orange-400">{title}</h2>
        </div>
        <div className="p-6 overflow-y-auto flex-grow">
          <div className="text-gray-300 whitespace-pre-wrap font-mono text-sm leading-relaxed">
            {children}
          </div>
        </div>
        <div className="bg-zinc-800/50 px-6 py-3 flex justify-end items-center gap-4 rounded-b-xl flex-shrink-0">
          <button
            onClick={onClose}
            className="bg-gray-600/50 text-gray-200 font-bold py-2 px-4 rounded-lg hover:bg-gray-500/80 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gray-500/50"
            autoFocus
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};

export default MemoModal;

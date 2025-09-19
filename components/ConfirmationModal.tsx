
import React from 'react';

interface ConfirmationModalProps {
  show: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: React.ReactNode;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ show, onClose, onConfirm, title, children }) => {
  if (!show) {
    return null;
  }

  // Handle keyboard events for accessibility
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
      aria-labelledby="confirmation-dialog-title"
    >
      <div
        className="bg-[#2a2f34] w-full max-w-lg rounded-xl shadow-2xl border border-gray-700"
        onClick={(e) => e.stopPropagation()}
        role="document"
      >
        <div className="p-6">
          <h2 id="confirmation-dialog-title" className="text-xl font-bold text-white">{title}</h2>
          <div className="text-gray-400 mt-4 text-sm">
            {children}
          </div>
        </div>
        <div className="bg-zinc-800/50 px-6 py-4 flex justify-end items-center gap-4 rounded-b-xl">
          <button
            onClick={onClose}
            className="bg-gray-600/50 text-gray-200 font-bold py-2 px-4 rounded-lg hover:bg-gray-500/80 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gray-500/50"
            aria-label="Cancel deletion"
          >
            ยกเลิก
          </button>
          <button
            onClick={onConfirm}
            className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-red-500/50 shadow-lg shadow-red-500/20"
            aria-label="Confirm deletion"
            autoFocus
          >
            ลบ
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;

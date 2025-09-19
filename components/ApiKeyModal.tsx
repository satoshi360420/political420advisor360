
import React, { useState } from 'react';

interface ApiKeyModalProps {
  show: boolean;
  onSubmit: (keys: { gemini: string; openai: string }) => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ show, onSubmit }) => {
  const [geminiKey, setGeminiKey] = useState('');
  const [openAiKey, setOpenAiKey] = useState('');

  if (!show) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (geminiKey.trim()) {
      onSubmit({ gemini: geminiKey, openai: openAiKey });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
      <div className="bg-[#2a2f34] w-full max-w-lg rounded-xl shadow-2xl border border-gray-700">
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <h2 className="text-xl font-bold text-white">จำเป็นต้องใช้ API Key สำหรับการพัฒนา</h2>
            <p className="text-gray-400 mt-2 text-sm">
              ไม่พบ API key กรุณาใส่คีย์ชั่วคราวเพื่อใช้งานแอปพลิเคชัน คีย์ของคุณจะไม่ถูกจัดเก็บหรือส่งไปที่ใดนอกจากผู้ให้บริการ AI และจะถูกบันทึกไว้ใน Local Storage ของเบราว์เซอร์สำหรับเซสชันนี้เท่านั้น
            </p>
            <div className="mt-6">
              <label htmlFor="gemini-key" className="block text-sm font-medium text-gray-300 mb-1">
                Google Gemini API Key
              </label>
              <input
                id="gemini-key"
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="w-full bg-[#212529] border border-gray-600 rounded-lg p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-shadow"
                placeholder="ป้อน Gemini API Key ของคุณ"
                required
                autoFocus
              />
            </div>
            <div className="mt-4">
               <label htmlFor="openai-key" className="block text-sm font-medium text-gray-300 mb-1">
                OpenAI API Key (ไม่บังคับ)
              </label>
              <input
                id="openai-key"
                type="password"
                value={openAiKey}
                onChange={(e) => setOpenAiKey(e.target.value)}
                className="w-full bg-[#212529] border border-gray-600 rounded-lg p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-shadow"
                placeholder="ป้อน OpenAI API Key ของคุณ"
              />
            </div>
          </div>
          <div className="bg-zinc-800/50 px-6 py-3 text-right rounded-b-xl">
            <button
              type="submit"
              disabled={!geminiKey.trim()}
              className="bg-[#F58220] text-[#212529] font-bold py-2 px-4 rounded-lg hover:bg-orange-500 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-orange-500/50 disabled:bg-gray-500 disabled:cursor-not-allowed shadow-lg shadow-orange-500/20 hover:scale-105 transform"
            >
              บันทึกและดำเนินการต่อ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApiKeyModal;
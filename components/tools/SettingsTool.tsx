
import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../icons/LoadingSpinner';
import CheckIcon from '../icons/CheckIcon';

interface SettingsToolProps {
  currentKeys: { gemini: string; openai: string };
  onSaveKeys: (keys: { gemini: string; openai: string }) => void;
}

const SettingsTool: React.FC<SettingsToolProps> = ({ currentKeys, onSaveKeys }) => {
  const [geminiKey, setGeminiKey] = useState('');
  const [openAiKey, setOpenAiKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setGeminiKey(currentKeys.gemini);
    setOpenAiKey(currentKeys.openai);
  }, [currentKeys]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    onSaveKeys({ gemini: geminiKey, openai: openAiKey });

    setTimeout(() => {
        setIsSaving(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000); // Hide success message after 2 seconds
    }, 500);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-[#2a2f34] p-6 sm:p-8 rounded-xl shadow-2xl border-t-4 border-[#F58220]">
        <h2 className="text-2xl font-bold text-white mb-1">ตั้งค่า API Key</h2>
        <p className="text-gray-400 mb-6">
          จัดการ API Key ของคุณสำหรับการพัฒนา คีย์จะถูกบันทึกใน Local Storage ของเบราว์เซอร์และจะไม่ถูกส่งไปที่อื่น
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="gemini-key" className="block text-sm font-medium text-gray-300 mb-1">
              Google Gemini API Key
            </label>
            <input
              id="gemini-key"
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="w-full bg-[#212529] border border-gray-600 rounded-lg p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-shadow"
              placeholder="Enter your Gemini API Key"
            />
             <p className="text-xs text-gray-500 mt-1">คีย์นี้จำเป็นสำหรับฟีเจอร์หลักทั้งหมดของแอปพลิเคชัน</p>
          </div>

          <div>
            <label htmlFor="openai-key" className="block text-sm font-medium text-gray-300 mb-1">
              OpenAI API Key (ไม่บังคับ)
            </label>
            <input
              id="openai-key"
              type="password"
              value={openAiKey}
              onChange={(e) => setOpenAiKey(e.target.value)}
              className="w-full bg-[#212529] border border-gray-600 rounded-lg p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#F58220] transition-shadow"
              placeholder="Enter your OpenAI API Key"
            />
            <p className="text-xs text-gray-500 mt-1">สำหรับฟีเจอร์ในอนาคตที่อาจใช้โมเดล OpenAI</p>
          </div>
          
          <div className="flex justify-end items-center gap-4">
              {saveSuccess && (
                 <div className="flex items-center space-x-1.5 text-green-400 transition-opacity duration-300">
                    <CheckIcon className="w-5 h-5" />
                    <span className="text-sm font-medium">บันทึกแล้ว!</span>
                </div>
              )}
            <button
              type="submit"
              disabled={isSaving}
              className="w-40 flex items-center justify-center bg-[#F58220] text-[#212529] font-bold py-2.5 px-4 rounded-lg hover:bg-orange-500 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-orange-500/50 disabled:bg-gray-500 disabled:cursor-not-allowed shadow-lg shadow-orange-500/20 hover:scale-105 transform"
            >
              {isSaving ? <LoadingSpinner className="w-6 h-6" /> : 'บันทึกคีย์'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsTool;

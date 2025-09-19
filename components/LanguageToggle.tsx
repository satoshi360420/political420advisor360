import React from 'react';

const LanguageToggle: React.FC<{
  language: 'en' | 'th';
  setLanguage: (lang: 'en' | 'th') => void;
  disabled: boolean;
}> = ({ language, setLanguage, disabled }) => {
  const toggleLanguage = () => {
    if (!disabled) {
      setLanguage(language === 'en' ? 'th' : 'en');
    }
  };

  return (
    <div className={`relative flex items-center justify-center w-40 h-10 rounded-full p-1 transition-colors duration-300 ${disabled ? 'bg-gray-700 cursor-not-allowed' : 'bg-zinc-700 cursor-pointer'}`} onClick={toggleLanguage}>
       <span className={`absolute left-1 top-1 w-[72px] h-8 bg-[#F58220] rounded-full shadow-md transition-transform duration-300 ease-in-out ${language === 'th' ? 'translate-x-[72px]' : 'translate-x-0'}`}></span>
       <div className="relative z-10 flex w-full justify-around">
           <span className={`font-bold transition-colors duration-300 ${language === 'en' ? 'text-gray-900' : 'text-white'}`}>English</span>
           <span className={`font-bold transition-colors duration-300 ${language === 'th' ? 'text-gray-900' : 'text-white'}`}>ไทย</span>
       </div>
       <input type="checkbox" className="sr-only" checked={language === 'th'} readOnly disabled={disabled} />
    </div>
  );
};

export default LanguageToggle;

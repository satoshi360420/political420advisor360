
import React from 'react';

const Tabs: React.FC<{
  activeTab: string;
  setActiveTab: (tab: string) => void;
}> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'agenda', name: 'ห้องสถานการณ์' },
    { id: 'tools', name: 'เครื่องมือวิเคราะห์' },
    { id: 'file_upload', name: 'อัปโหลดและวิเคราะห์ไฟล์' },
    { id: 'knowledge', name: 'ศูนย์ความรู้' },
  ];

  return (
    <div className="border-b border-gray-700 sticky top-16 z-40 bg-[#212529]/80 backdrop-blur-lg">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                ${activeTab === tab.id
                  ? 'border-[#F58220] text-white bg-zinc-800/50'
                  : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500 hover:bg-zinc-800/20'}
                whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm focus:outline-none transition-all duration-200 rounded-t-lg
              `}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default Tabs;

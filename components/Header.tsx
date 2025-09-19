
import React from 'react';
import Logo from './Logo';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-[#212529]/80 backdrop-blur-lg border-b border-white/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Logo className="h-9 w-9" />
            <h1 className="text-xl font-semibold text-white tracking-wider">
              พรรคประชาชน <span className="text-[#F58220]">AI</span>
            </h1>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
                <p className="text-sm font-semibold text-white">ศิรินทร์ สงวนสิน</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-300 ring-2 ring-orange-500/50">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

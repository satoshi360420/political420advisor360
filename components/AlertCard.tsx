
import React from 'react';
import LoadingSpinner from './icons/LoadingSpinner';

interface AlertCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    buttonText: string;
    onClick: () => void;
    isLoading?: boolean;
    theme?: 'default' | 'success';
}

const AlertCard: React.FC<AlertCardProps> = ({ icon, title, description, buttonText, onClick, isLoading = false, theme = 'default' }) => {
    const themeClasses = {
        default: {
            bg: 'bg-zinc-800/70',
            border: 'border-zinc-700',
            button: 'bg-orange-600 hover:bg-orange-500 text-white'
        },
        success: {
            bg: 'bg-green-900/40',
            border: 'border-green-800/70',
            button: 'bg-green-600 hover:bg-green-500 text-white'
        }
    };
    const currentTheme = themeClasses[theme];
    
    return (
        <div className={`p-4 rounded-lg border flex flex-col md:flex-row items-start md:items-center gap-4 ${currentTheme.bg} ${currentTheme.border}`}>
            <div className="flex-shrink-0 text-orange-400">
                {icon}
            </div>
            <div className="flex-grow">
                <h4 className="font-bold text-white">{title}</h4>
                <p className="text-sm text-gray-400 mt-1">{description}</p>
            </div>
            <button 
                onClick={onClick}
                disabled={isLoading}
                className={`flex-shrink-0 w-full md:w-auto flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-900 focus:ring-orange-400 disabled:bg-gray-500 disabled:cursor-wait ${currentTheme.button}`}
            >
                {isLoading ? <LoadingSpinner className="w-5 h-5" /> : buttonText}
            </button>
        </div>
    );
};

export default AlertCard;

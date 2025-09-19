import React from 'react';

const GoogleDriveIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M0 0h24v24H0z" fill="none"/>
        <path d="M7.71 3.25L1.15 15.01l3.54 6.13l6.56-11.26z"/>
        <path d="M14.28 2.25L7.62 13.26l3.54 6.13l6.66-11.52zm-3.53 18.13l-3.54-6.13H21.9l-3.53 6.13z"/>
    </svg>
);

export default GoogleDriveIcon;

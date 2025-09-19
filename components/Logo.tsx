
import React from 'react';

const Logo: React.FC<{ className?: string }> = ({ className = 'h-10 w-10' }) => {
  return (
    <svg 
      className={className}
      viewBox="0 0 100 100" 
      xmlns="http://www.w3.org/2000/svg"
      aria-label="โลโก้พรรคประชาชน AI"
    >
      <circle cx="50" cy="50" r="48" fill="#212529" stroke="#F58220" strokeWidth="4" />
      <path 
        d="M35 25 H 60 Q 75 40 60 55 L 60 75 H 35 V 25 M 35 45 H 55 Q 65 45 55 50" 
        fill="#F58220" 
      />
    </svg>
  );
};

export default Logo;
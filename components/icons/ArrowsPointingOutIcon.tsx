import React from 'react';

const ArrowsPointingOutIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    {...props}
    >
    <path 
      fillRule="evenodd" 
      d="M3.75 12a.75.75 0 0 1 .75-.75h15a.75.75 0 0 1 0 1.5h-15a.75.75 0 0 1-.75-.75Z" 
      clipRule="evenodd" 
    />
    <path 
      fillRule="evenodd" 
      d="M9.53 4.47a.75.75 0 0 1 0 1.06L5.81 9.25h3.44a.75.75 0 0 1 0 1.5H4.5a.75.75 0 0 1-.75-.75V4.5a.75.75 0 0 1 1.5 0v3.44L9.53 4.47ZM14.47 19.53a.75.75 0 0 1 0-1.06L18.19 14.75h-3.44a.75.75 0 0 1 0-1.5h4.75a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-3.44L14.47 19.53Z" 
      clipRule="evenodd" 
    />
  </svg>
);

export default ArrowsPointingOutIcon;

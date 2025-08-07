import React from 'react';

const ArrowsPointingInIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    {...props}
  >
    <path 
      fillRule="evenodd" 
      d="M12 3.75a.75.75 0 0 1 .75.75v15a.75.75 0 0 1-1.5 0v-15a.75.75 0 0 1 .75-.75Z" 
      clipRule="evenodd" 
    />
    <path 
      fillRule="evenodd" 
      d="M4.47 9.53a.75.75 0 0 1 1.06 0L9.25 5.81v3.44a.75.75 0 0 1-1.5 0V4.5a.75.75 0 0 1 .75-.75h4.75a.75.75 0 0 1 0 1.5H9.81L5.53 9.53a.75.75 0 0 1-1.06 0ZM19.53 14.47a.75.75 0 0 1-1.06 0L14.75 18.19v-3.44a.75.75 0 0 1 1.5 0v4.75a.75.75 0 0 1-.75.75h-4.75a.75.75 0 0 1 0-1.5h3.44L18.47 14.47a.75.75 0 0 1 1.06 0Z" 
      clipRule="evenodd" 
    />
  </svg>
);

export default ArrowsPointingInIcon;
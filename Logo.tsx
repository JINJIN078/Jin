
import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

const Logo: React.FC<LogoProps> = ({ className = "", size = 48 }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 115" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer Hexagon Shape */}
      <path 
        d="M50 0L93.3013 25V75L50 100L6.69873 75V25L50 0Z" 
        fill="white" 
        fillOpacity="0.1"
      />
      {/* The leaf/geometric inner pattern based on the image */}
      <path 
        fillRule="evenodd" 
        clipRule="evenodd" 
        d="M50 12L84 31.6269V70.3731L50 90L16 70.3731V31.6269L50 12ZM50 20L77 35.5841V66.4159L50 82L23 66.4159V35.5841L50 20Z" 
        fill="currentColor"
      />
      <path d="M50 25V82" stroke="currentColor" strokeWidth="4" />
      <path d="M50 45L77 30" stroke="currentColor" strokeWidth="4" />
      <path d="M50 45L23 30" stroke="currentColor" strokeWidth="4" />
      <path d="M50 65L77 50" stroke="currentColor" strokeWidth="4" />
      <path d="M50 65L23 50" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
};

export default Logo;

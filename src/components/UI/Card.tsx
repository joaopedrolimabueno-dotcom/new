import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className = '', hover = false }) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 transition-all duration-200 ${
      hover ? 'hover:shadow-md hover:scale-[1.02]' : ''
    } ${className}`}>
      {children}
    </div>
  );
};

export default Card;
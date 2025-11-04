import React from 'react';
import { HardHat } from 'lucide-react';

interface EngenheiroVirtualButtonProps {
  onClick: () => void;
  isOpen: boolean;
}

export function EngenheiroVirtualButton({ onClick, isOpen }: EngenheiroVirtualButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-bolt-blue-300 ${
        isOpen
          ? 'bg-gray-600 hover:bg-gray-700'
          : 'bg-gradient-to-r from-bolt-blue-600 to-blue-700 hover:from-bolt-blue-700 hover:to-blue-800'
      }`}
      aria-label="Engenheiro Virtual"
      title="Engenheiro Virtual"
    >
      {isOpen ? (
        <svg
          className="w-6 h-6 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      ) : (
        <HardHat className="w-6 h-6 text-white" />
      )}
    </button>
  );
}

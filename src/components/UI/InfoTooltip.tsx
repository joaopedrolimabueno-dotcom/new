import React, { useState, useEffect, useRef } from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTooltipProps {
  content: string;
  label: string;
  position?: 'top' | 'right' | 'bottom' | 'left';
}

export function InfoTooltip({ content, label, position = 'right' }: InfoTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isOpen && timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (isOpen) {
      timeoutRef.current = setTimeout(() => {
        if (!tooltipRef.current?.matches(':hover') && !buttonRef.current?.matches(':focus')) {
          setIsOpen(false);
        }
      }, 6000);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        tooltipRef.current &&
        buttonRef.current &&
        !tooltipRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen && isMobile) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside as any);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside as any);
    };
  }, [isOpen, isMobile]);

  const handleMouseEnter = () => {
    if (!isMobile) {
      setIsOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      setIsOpen(false);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen(!isOpen);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const getPositionClasses = () => {
    if (isMobile) {
      return 'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-sm';
    }

    const positions = {
      top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
      right: 'left-full top-1/2 -translate-y-1/2 ml-2',
      bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
      left: 'right-full top-1/2 -translate-y-1/2 mr-2'
    };

    return `${positions[position]} w-72`;
  };

  const tooltipId = `tooltip-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="relative inline-flex items-center">
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex items-center justify-center w-4 h-4 ml-1.5 text-blue-500 hover:text-blue-700 focus:text-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded-full"
        aria-label={`Ajuda: ${label}`}
        aria-describedby={isOpen ? tooltipId : undefined}
        aria-expanded={isOpen}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        <HelpCircle className="w-4 h-4" />
      </button>

      {isOpen && (
        <>
          {isMobile && (
            <div className="fixed inset-0 bg-black bg-opacity-30 z-[9998]" aria-hidden="true" />
          )}

          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            className={`
              ${getPositionClasses()}
              ${isMobile ? 'z-[9999]' : 'absolute z-50'}
              bg-white border border-gray-200 rounded-lg shadow-lg p-3
              animate-in fade-in slide-in-from-bottom-1 duration-200
            `}
            onMouseEnter={() => {
              if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
              }
            }}
            onMouseLeave={handleMouseLeave}
          >
            <p className="text-sm text-gray-700 leading-relaxed">
              {content}
            </p>

            {!isMobile && (
              <div
                className={`
                  absolute w-2 h-2 bg-white border rotate-45
                  ${position === 'right' ? '-left-1 top-1/2 -translate-y-1/2 border-r-0 border-t-0 border-gray-200' : ''}
                  ${position === 'left' ? '-right-1 top-1/2 -translate-y-1/2 border-l-0 border-b-0 border-gray-200' : ''}
                  ${position === 'top' ? '-bottom-1 left-1/2 -translate-x-1/2 border-t-0 border-l-0 border-gray-200' : ''}
                  ${position === 'bottom' ? '-top-1 left-1/2 -translate-x-1/2 border-b-0 border-r-0 border-gray-200' : ''}
                `}
                aria-hidden="true"
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { HelpCircle, Info } from 'lucide-react';

interface TooltipProps {
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  variant?: 'help' | 'info' | 'warning';
  delay?: number;
  maxWidth?: string;
  className?: string;
  disabled?: boolean;
}

const Tooltip: React.FC<TooltipProps> = ({ 
  text, 
  position = 'top',
  variant = 'help',
  delay = 300,
  maxWidth = 'max-w-xs',
  disabled = false,
  className = '' 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [timeoutId, setTimeoutId] = useState<number | null>(null);

  if (disabled) {
    return null;
  }

  const showTooltip = () => {
    if (timeoutId) clearTimeout(timeoutId);
    const id = setTimeout(() => setIsVisible(true), delay);
    setTimeoutId(id);
  };

  const hideTooltip = () => {
    if (timeoutId) clearTimeout(timeoutId);
    setIsVisible(false);
  };

  const getPositionClasses = () => {
    switch (position) {
      case 'bottom':
        return 'top-full left-1/2 transform -translate-x-1/2 mt-2';
      case 'left':
        return 'right-full top-1/2 transform -translate-y-1/2 mr-2';
      case 'right':
        return 'left-full top-1/2 transform -translate-y-1/2 ml-2';
      default: // top
        return 'bottom-full left-1/2 transform -translate-x-1/2 mb-2';
    }
  };

  const getArrowClasses = () => {
    switch (position) {
      case 'bottom':
        return 'bottom-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-b-gray-800 border-t-0';
      case 'left':
        return 'left-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-l-gray-800 border-r-0';
      case 'right':
        return 'right-full top-1/2 transform -translate-y-1/2 border-t-transparent border-b-transparent border-r-gray-800 border-l-0';
      default: // top
        return 'top-full left-1/2 transform -translate-x-1/2 border-l-transparent border-r-transparent border-t-gray-800 border-b-0';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'info':
        return 'bg-blue-800 border-blue-600 text-blue-100';
      case 'warning':
        return 'bg-yellow-800 border-yellow-600 text-yellow-100';
      default: // help
        return 'bg-gray-800 border-gray-700 text-white';
    }
  };

  const getIcon = () => {
    switch (variant) {
      case 'info':
        return <Info className="h-4 w-4" />;
      case 'warning':
        return <HelpCircle className="h-4 w-4" />;
      default:
        return <HelpCircle className="h-4 w-4" />;
    }
  };

  const getIconColor = () => {
    switch (variant) {
      case 'info':
        return 'text-blue-400 hover:text-blue-300';
      case 'warning':
        return 'text-yellow-400 hover:text-yellow-300';
      default:
        return 'text-gray-400 hover:text-gray-300';
    }
  };

  const getArrowBorderColor = () => {
    switch (variant) {
      case 'info':
        return '#1e40af';
      case 'warning':
        return '#a16207';
      default:
        return '#374151';
    }
  };
  return (
    <div className={`relative inline-block ${className}`}>
      <button
        type="button"
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        className={`ml-1 ${getIconColor()} transition-colors focus:outline-none`}
        aria-label="Help"
        aria-describedby={isVisible ? 'tooltip' : undefined}
      >
        {getIcon()}
      </button>
      
      {isVisible && (
        <div 
          className={`absolute z-50 ${getPositionClasses()} animate-fade-in`}
          role="tooltip"
          id="tooltip"
        >
          <div className={`${getVariantClasses()} text-sm rounded-lg px-3 py-2 shadow-lg ${maxWidth} whitespace-normal`}>
            {text}
          </div>
          <div 
            className={getArrowClasses()}
            style={{
              borderTopColor: position === 'bottom' ? 'transparent' : getArrowBorderColor(),
              borderBottomColor: position === 'top' ? 'transparent' : getArrowBorderColor(),
              borderLeftColor: position === 'right' ? 'transparent' : getArrowBorderColor(),
              borderRightColor: position === 'left' ? 'transparent' : getArrowBorderColor()
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Tooltip;
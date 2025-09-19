import React from 'react';
import { Clock, X } from 'lucide-react';
import Tooltip from './Tooltip';

interface RecentlyUsedSelectProps {
  recentItems: string[];
  onSelect: (itemName: string) => void;
  onClear?: () => void;
  title?: string;
  maxItems?: number;
  className?: string;
}

const RecentlyUsedSelect: React.FC<RecentlyUsedSelectProps> = ({
  recentItems,
  onSelect,
  onClear,
  title = "Recently Used",
  maxItems = 5,
  className = ""
}) => {
  if (!recentItems || recentItems.length === 0) {
    return null;
  }

  const displayItems = recentItems.slice(0, maxItems);

  return (
    <div className={`bg-gray-800 rounded-xl border border-gray-700 p-5 hover:border-purple-500/50 transition-all ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-purple-400" />
          <h4 className="text-base font-semibold text-gray-200 flex items-center">
            {title}
            <Tooltip 
              text="Quick access to your most recently used materials. Click any item to auto-fill the form." 
              variant="info"
            />
          </h4>
        </div>
        {onClear && (
          <button
            onClick={onClear}
            className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
            title="Clear recent items"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
      
      <div className="flex flex-wrap gap-3">
        {displayItems.map((itemName, index) => (
          <button
            key={`${itemName}-${index}`}
            onClick={() => onSelect(itemName)}
            className="bg-gray-700 hover:bg-purple-600 text-gray-300 hover:text-white px-4 py-2.5 rounded-xl text-sm font-medium border border-gray-600 hover:border-purple-500 transition-all duration-200 flex items-center gap-2 hover:scale-105 active:scale-95 hover:shadow-lg"
          >
            <span className="truncate max-w-[140px]">{itemName}</span>
            {index === 0 && (
              <span className="text-xs bg-green-500 text-white px-2 py-1 rounded-full animate-pulse">
                ⭐
              </span>
            )}
            {index === 1 && (
              <span className="text-xs text-purple-400">
                🕒
              </span>
            )}
          </button>
        ))}
      </div>
      
      {recentItems.length > maxItems && (
        <p className="text-xs text-gray-500 mt-2">
          Showing {maxItems} of {recentItems.length} recent items
        </p>
      )}
    </div>
  );
};

export default RecentlyUsedSelect;
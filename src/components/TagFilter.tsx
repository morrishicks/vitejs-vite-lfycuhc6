import React from 'react';
import { Tag, X } from 'lucide-react';

interface TagFilterProps {
  availableTags: string[];
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  onClearAll: () => void;
  className?: string;
}

const TagFilter: React.FC<TagFilterProps> = ({
  availableTags,
  selectedTags,
  onTagToggle,
  onClearAll,
  className = ""
}) => {
  if (availableTags.length === 0) {
    return null;
  }

  return (
    <div className={`bg-gray-800 rounded-lg border border-gray-700 p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-purple-400" />
          <h4 className="text-sm font-medium text-gray-300">Filter by Tags</h4>
        </div>
        {selectedTags.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs text-gray-400 hover:text-red-400 transition-colors flex items-center gap-1"
          >
            <X className="h-3 w-3" />
            Clear All
          </button>
        )}
      </div>
      
      <div className="flex flex-wrap gap-2">
        {availableTags.map(tag => {
          const isSelected = selectedTags.includes(tag);
          return (
            <button
              key={tag}
              onClick={() => onTagToggle(tag)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 flex items-center gap-1 ${
                isSelected
                  ? 'bg-purple-600 text-white border-purple-600 shadow-md'
                  : 'bg-gray-700 text-gray-300 border-gray-600 hover:border-purple-500 hover:text-white'
              }`}
            >
              <Tag className="h-3 w-3" />
              {tag}
              {isSelected && (
                <span className="text-xs bg-purple-700 text-white px-1 py-0.5 rounded-full ml-1">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
      
      {selectedTags.length > 0 && (
        <p className="text-xs text-gray-500 mt-2">
          {selectedTags.length} tag{selectedTags.length !== 1 ? 's' : ''} selected
        </p>
      )}
    </div>
  );
};

export default TagFilter;
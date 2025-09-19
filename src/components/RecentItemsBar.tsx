import React from 'react';

interface RecentItemsBarProps {
  recent: string[];
  onSelect: (name: string) => void;
}

const RecentItemsBar: React.FC<RecentItemsBarProps> = ({ recent, onSelect }) => {
  if (!recent || recent.length === 0) return null;

  return (
    <div className="mb-3">
      <h4 className="text-sm text-gray-300 mb-2">Recent Items:</h4>
      <div className="flex flex-wrap gap-2">
        {recent.map((name, idx) => (
          <button
            key={idx}
            className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full text-sm text-white border border-gray-600 transition-colors"
            onClick={() => onSelect(name)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RecentItemsBar;
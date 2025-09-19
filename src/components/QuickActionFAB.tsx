import React, { useState } from 'react';
import { Plus, Package, ArrowLeftRight, Activity, X } from 'lucide-react';

interface QuickActionFABProps {
  onQuickUse: () => void;
  onQuickAdd: () => void;
  onQuickTransfer: () => void;
  onScan: () => void;
}

const QuickActionFAB: React.FC<QuickActionFABProps> = ({
  onQuickUse,
  onQuickAdd,
  onQuickTransfer,
  onScan
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    { icon: Activity, label: 'Quick Use', action: onQuickUse, color: 'bg-red-500' },
    { icon: Package, label: 'Quick Add', action: onQuickAdd, color: 'bg-green-500' },
    { icon: ArrowLeftRight, label: 'Transfer', action: onQuickTransfer, color: 'bg-blue-500' },
    { icon: Package, label: 'Scan', action: onScan, color: 'bg-purple-500' },
  ];

  const handleActionClick = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Action buttons */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 space-y-3">
          {actions.map((action, index) => {
            const Icon = action.icon;
            return (
              <div
                key={index}
                className="flex items-center space-x-3 animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <span className="bg-gray-800 text-white px-3 py-1 rounded-lg text-sm font-medium shadow-lg">
                  {action.label}
                </span>
                <button
                  onClick={() => handleActionClick(action.action)}
                  className={`w-12 h-12 ${action.color} rounded-full shadow-lg flex items-center justify-center text-white transform transition-transform active:scale-95`}
                >
                  <Icon size={20} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Main FAB */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-purple-600 rounded-full shadow-lg flex items-center justify-center text-white z-50 transform transition-all duration-300 ${
          isOpen ? 'rotate-45 bg-red-500' : 'hover:scale-105'
        } active:scale-95`}
      >
        {isOpen ? <X size={24} /> : <Plus size={24} />}
      </button>
    </>
  );
};

export default QuickActionFAB;
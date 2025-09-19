import React, { useState, useRef } from 'react';
import { Edit2, Trash2, Package, AlertTriangle } from 'lucide-react';
import type { InventoryItem } from '../types/inventory';

interface SwipeableCardProps {
  item: InventoryItem;
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
}

const SwipeableCard: React.FC<SwipeableCardProps> = ({ item, onEdit, onDelete }) => {
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const currentX = useRef(0);

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity === 0) return { status: 'out', color: 'text-red-400', bg: 'bg-red-900/20', indicator: 'bg-red-500' };
    if (item.minThreshold && item.quantity <= item.minThreshold) {
      return { status: 'low', color: 'text-yellow-400', bg: 'bg-yellow-900/20', indicator: 'bg-yellow-500' };
    }
    return { status: 'good', color: 'text-green-400', bg: 'bg-green-900/20', indicator: 'bg-green-500' };
  };

  const stockStatus = getStockStatus(item);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    startX.current = e.touches[0].clientX;
    currentX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    
    currentX.current = e.touches[0].clientX;
    const diff = currentX.current - startX.current;
    
    // Only allow left swipe (negative values)
    if (diff < 0) {
      setSwipeOffset(Math.max(diff, -120));
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    
    // Snap to position based on swipe distance
    if (swipeOffset < -60) {
      setSwipeOffset(-120); // Show actions
    } else {
      setSwipeOffset(0); // Hide actions
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startX.current = e.clientX;
    currentX.current = e.clientX;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    
    currentX.current = e.clientX;
    const diff = currentX.current - startX.current;
    
    if (diff < 0) {
      setSwipeOffset(Math.max(diff, -120));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    
    if (swipeOffset < -60) {
      setSwipeOffset(-120);
    } else {
      setSwipeOffset(0);
    }
  };

  const handleMouseLeave = () => {
    if (isDragging) {
      setIsDragging(false);
      setSwipeOffset(0);
    }
  };

  return (
    <div className="relative overflow-hidden bg-gray-800 rounded-xl border border-gray-700 mb-3">
      {/* Action buttons (revealed on swipe) */}
      <div className="absolute right-0 top-0 h-full flex">
        <button
          onClick={() => onEdit(item)}
          className="w-16 h-full bg-blue-600 flex items-center justify-center text-white"
        >
          <Edit2 size={20} />
        </button>
        <button
          onClick={() => onDelete(item.id)}
          className="w-16 h-full bg-red-600 flex items-center justify-center text-white"
        >
          <Trash2 size={20} />
        </button>
      </div>

      {/* Main card content */}
      <div
        className="relative bg-gray-800 p-4 transition-transform duration-200 ease-out"
        style={{ transform: `translateX(${swipeOffset}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center flex-1">
            <div className={`p-2 rounded-lg mr-3 ${stockStatus.bg} relative`}>
              <Package className={`h-5 w-5 ${stockStatus.color}`} />
              <div className={`absolute -top-1 -right-1 w-3 h-3 ${stockStatus.indicator} rounded-full`}></div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-white text-sm truncate">{item.name}</h3>
              <p className="text-xs text-gray-400 truncate">{item.category}</p>
              <div className="flex items-center mt-1">
                <span className={`text-sm font-medium ${stockStatus.color}`}>
                  {item.quantity} {item.unit}
                </span>
                <span className="text-xs text-gray-500 ml-2">@ {item.location}</span>
              </div>
            </div>
          </div>
          
          {stockStatus.status !== 'good' && (
            <div className="ml-2">
              <AlertTriangle className={`h-4 w-4 ${stockStatus.color}`} />
            </div>
          )}
        </div>

        {/* Progress bar for stock level */}
        {item.minThreshold && (
          <div className="mt-3">
            <div className="w-full bg-gray-700 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  item.quantity === 0 ? 'bg-red-500' :
                  item.quantity <= item.minThreshold ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{
                  width: `${Math.min((item.quantity / (item.maxLimit || item.minThreshold * 2)) * 100, 100)}%`
                }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SwipeableCard;
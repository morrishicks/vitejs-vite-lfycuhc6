import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

interface UseRecentItemsReturn {
  recentItems: string[];
  addRecentItem: (itemName: string) => void;
  clearRecentItems: () => void;
  removeRecentItem: (itemName: string) => void;
}

export const useRecentItems = (
  storageKey: string, 
  maxItems: number = 5
): UseRecentItemsReturn => {
  const [recentItems, setRecentItems] = useLocalStorage<string[]>(storageKey, []);

  const addRecentItem = useCallback((itemName: string) => {
    if (!itemName || !itemName.trim()) return;
    
    const trimmedName = itemName.trim();
    setRecentItems(prev => {
      // Remove if already exists to avoid duplicates
      const filtered = prev.filter(name => name !== trimmedName);
      // Add to beginning and limit to maxItems
      return [trimmedName, ...filtered].slice(0, maxItems);
    });
  }, [setRecentItems, maxItems]);

  const clearRecentItems = useCallback(() => {
    setRecentItems([]);
  }, [setRecentItems]);

  const removeRecentItem = useCallback((itemName: string) => {
    setRecentItems(prev => prev.filter(name => name !== itemName));
  }, [setRecentItems]);

  return {
    recentItems,
    addRecentItem,
    clearRecentItems,
    removeRecentItem
  };
};
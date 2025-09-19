import { useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { InventoryItem } from '../types/inventory';

// Common electrical contractor tags
const DEFAULT_TAGS = [
  'electrical',
  'wire',
  'conduit',
  'outlet',
  'switch',
  'breaker',
  'panel',
  'lighting',
  'safety',
  'tools',
  'hardware',
  'connector',
  'cable',
  'residential',
  'commercial',
  'industrial',
  'indoor',
  'outdoor',
  'weatherproof',
  'heavy-duty',
  'standard',
  'premium',
  'emergency',
  'backup',
  'temporary',
  'permanent',
  'new-install',
  'replacement',
  'repair',
  'maintenance'
];

export const useTagSuggestions = () => {
  const [items] = useLocalStorage<InventoryItem[]>('alokin-inventory-items', []);
  
  const suggestions = useMemo(() => {
    // Get all existing tags from inventory items
    const existingTags = items
      .flatMap(item => item.tags || [])
      .filter((tag, index, array) => array.indexOf(tag) === index); // Remove duplicates
    
    // Combine with default tags and remove duplicates
    const allTags = [...new Set([...DEFAULT_TAGS, ...existingTags])];
    
    // Sort alphabetically
    return allTags.sort();
  }, [items]);

  const getTagUsageCount = (tag: string): number => {
    return items.filter(item => item.tags?.includes(tag)).length;
  };

  const getMostUsedTags = (limit: number = 10): string[] => {
    const tagCounts = suggestions.map(tag => ({
      tag,
      count: getTagUsageCount(tag)
    }));
    
    return tagCounts
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, limit)
      .map(({ tag }) => tag);
  };

  const getAllUniqueTags = (): string[] => {
    return items
      .flatMap(item => item.tags || [])
      .filter((tag, index, array) => array.indexOf(tag) === index)
      .sort();
  };

  return {
    suggestions,
    getTagUsageCount,
    getMostUsedTags,
    getAllUniqueTags
  };
};
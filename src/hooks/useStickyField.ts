import { useState } from 'react';

export function useStickyField(key: string, defaultValue: string = ''): [string, (value: string) => void] {
  const [value, setValue] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored || defaultValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return defaultValue;
    }
  });

  const setStickyValue = (newValue: string) => {
    setValue(newValue);
    try {
      localStorage.setItem(key, newValue);
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [value, setStickyValue];
}
import React, { createContext, useState, useContext, useEffect } from 'react';

interface UndoItem<T = any> {
  action: string;
  data: T;
  undoCallback: () => void;
}

interface UndoContextType<T = any> {
  showUndo: (item: UndoItem<T>) => void;
  undoItem: UndoItem<T> | null;
  clearUndo: () => void;
}

const UndoContext = createContext<UndoContextType | undefined>(undefined);

export const UndoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [undoItem, setUndoItem] = useState<UndoItem | null>(null);

  useEffect(() => {
    if (undoItem) {
      const timer = setTimeout(() => setUndoItem(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [undoItem]);

  const showUndo = (item: UndoItem) => setUndoItem(item);
  const clearUndo = () => setUndoItem(null);

  return (
    <UndoContext.Provider value={{ showUndo, undoItem, clearUndo }}>
      {children}
    </UndoContext.Provider>
  );
};

export const useUndo = () => {
  const context = useContext(UndoContext);
  if (!context) throw new Error('useUndo must be used within UndoProvider');
  return context;
};
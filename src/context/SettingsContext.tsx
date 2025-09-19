import React, { createContext, useContext, useState } from 'react';

interface SettingsContextType {
  hapticsEnabled: boolean;
  toggleHaptics: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  const toggleHaptics = () => setHapticsEnabled(prev => !prev);

  return (
    <SettingsContext.Provider value={{ hapticsEnabled, toggleHaptics }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};
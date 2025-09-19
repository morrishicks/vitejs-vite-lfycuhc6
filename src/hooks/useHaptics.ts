import { useSettings } from '../context/SettingsContext';

export const useHaptics = () => {
  const { hapticsEnabled } = useSettings();

  const triggerHaptic = (type: 'light' | 'medium' | 'heavy' = 'light') => {
    if (!hapticsEnabled) return;

    // Check if the device supports haptic feedback
    if ('vibrate' in navigator) {
      switch (type) {
        case 'light':
          navigator.vibrate(10);
          break;
        case 'medium':
          navigator.vibrate(20);
          break;
        case 'heavy':
          navigator.vibrate(50);
          break;
      }
    }

    // For iOS devices with haptic feedback support
    if ('hapticFeedback' in window) {
      try {
        switch (type) {
          case 'light':
            (window as any).hapticFeedback.impactOccurred('light');
            break;
          case 'medium':
            (window as any).hapticFeedback.impactOccurred('medium');
            break;
          case 'heavy':
            (window as any).hapticFeedback.impactOccurred('heavy');
            break;
        }
      } catch (error) {
        console.warn('Haptic feedback not available:', error);
      }
    }
  };

  const triggerSuccess = () => triggerHaptic('light');
  const triggerWarning = () => triggerHaptic('medium');
  const triggerError = () => triggerHaptic('heavy');

  return {
    triggerHaptic,
    triggerSuccess,
    triggerWarning,
    triggerError,
    isEnabled: hapticsEnabled
  };
};
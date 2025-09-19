export const haptics = {
  success: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  },
  error: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]);
    }
  },
  warning: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(100);
    }
  }
};
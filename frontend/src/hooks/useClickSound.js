import { useEffect, useCallback } from 'react';

// Global click sound hook
export function useGlobalClickSound() {
  const playClickSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
      console.log('Audio not supported');
    }
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      const target = e.target;
      const clickableSelectors = [
        'button',
        'a',
        '[role="button"]',
        '[data-clickable]',
        'input[type="submit"]',
        'input[type="button"]',
        '.clickable'
      ];
      
      // Check if clicked element or any parent is clickable
      const isClickable = clickableSelectors.some(selector => 
        target.matches(selector) || target.closest(selector)
      );
      
      if (isClickable) {
        playClickSound();
      }
    };

    document.addEventListener('click', handleClick);
    
    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, [playClickSound]);
}

export default useGlobalClickSound;

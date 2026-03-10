import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCallback } from 'react';

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  // Play click sound function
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

  // Handle navigation with sound
  const handleNavClick = useCallback((path) => {
    playClickSound();
    navigate(path);
  }, [navigate, playClickSound]);

  // Don't show on admin pages
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const isHomeActive = location.pathname === '/';
  const isPronosticsActive = location.pathname === '/pronostics' || location.pathname.startsWith('/tournament');

  const navItems = [
    {
      id: 'home',
      path: '/',
      label: 'HOME',
      icon: 'https://customer-assets.emergentagent.com/job_c7081c75-67ad-442e-a822-285eeab77103/artifacts/2krrc2fp_IMG_1775.png',
      bgGradient: 'linear-gradient(180deg, #1e90ff 0%, #0066cc 50%, #003d7a 100%)',
      rayPattern: 'radial-gradient(ellipse at center, rgba(255,255,255,0.15) 0%, transparent 70%)',
      isActive: isHomeActive,
      glowColor: 'rgba(30, 144, 255, 0.6)'
    },
    {
      id: 'pronostics',
      path: '/pronostics',
      label: 'PRONOSTICI',
      icon: 'https://customer-assets.emergentagent.com/job_c7081c75-67ad-442e-a822-285eeab77103/artifacts/68mns9xk_IMG_1777.png',
      bgGradient: 'linear-gradient(180deg, #228B22 0%, #166534 50%, #14532d 100%)',
      rayPattern: 'radial-gradient(ellipse at center, rgba(255,255,255,0.1) 0%, transparent 70%)',
      isActive: isPronosticsActive,
      glowColor: 'rgba(34, 197, 94, 0.6)'
    }
  ];

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-40 flex safe-area-bottom"
      style={{ 
        height: '95px',
        background: 'linear-gradient(180deg, #1a1a1a 0%, #0d0d0d 100%)',
        borderTop: '2px solid #333'
      }}
      data-testid="bottom-nav"
    >
      {navItems.map((item, index) => (
        <motion.button
          key={item.id}
          onClick={() => handleNavClick(item.path)}
          className="flex-1 relative overflow-hidden"
          whileTap={{ scale: 0.95 }}
          data-testid={`nav-${item.id}`}
          style={{
            borderRight: index < navItems.length - 1 ? '1px solid #333' : 'none'
          }}
        >
          {/* Background with gradient and rays */}
          <div 
            className="absolute inset-0 transition-all duration-300"
            style={{
              background: item.bgGradient,
              opacity: item.isActive ? 1 : 0.7
            }}
          />
          
          {/* Ray pattern overlay */}
          <div 
            className="absolute inset-0"
            style={{
              background: item.rayPattern,
              opacity: item.isActive ? 1 : 0.5
            }}
          />
          
          {/* Sunburst rays effect */}
          <div 
            className="absolute inset-0 overflow-hidden"
            style={{
              background: item.isActive 
                ? `repeating-conic-gradient(from 0deg, transparent 0deg 10deg, rgba(255,255,255,0.03) 10deg 20deg)`
                : 'none'
            }}
          />

          {/* Active glow effect */}
          {item.isActive && (
            <motion.div 
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                boxShadow: `inset 0 0 30px ${item.glowColor}`,
                background: 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 50%)'
              }}
            />
          )}

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center justify-center h-full">
            <motion.img 
              src={item.icon}
              alt={item.label}
              className="object-contain drop-shadow-lg"
              style={{
                height: item.isActive ? '72px' : '66px',
                width: item.isActive ? '72px' : '66px',
                filter: item.isActive 
                  ? 'drop-shadow(0 4px 8px rgba(0,0,0,0.5)) brightness(1.1)' 
                  : 'drop-shadow(0 2px 4px rgba(0,0,0,0.3)) brightness(0.9)',
                transition: 'all 0.2s ease-out'
              }}
              animate={{
                scale: item.isActive ? 1.05 : 1,
                y: item.isActive ? -2 : 0
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            />
            <span 
              className="text-xs font-black tracking-wider absolute bottom-2"
              style={{ 
                color: item.isActive ? '#ffffff' : 'rgba(255,255,255,0.7)',
                textShadow: item.isActive 
                  ? '0 2px 4px rgba(0,0,0,0.8), 0 0 10px rgba(255,255,255,0.3)' 
                  : '0 1px 2px rgba(0,0,0,0.5)',
                fontSize: '11px',
                letterSpacing: '1px'
              }}
            >
              {item.label}
            </span>
          </div>

          {/* Bottom highlight line for active state */}
          {item.isActive && (
            <motion.div 
              className="absolute bottom-0 left-0 right-0 h-1"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)'
              }}
            />
          )}
        </motion.button>
      ))}
    </nav>
  );
}

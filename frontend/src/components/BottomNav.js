import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show on admin pages
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const isHomeActive = location.pathname === '/';
  const isPronosticsActive = location.pathname === '/pronostics';
  const isTorneiActive = location.pathname.startsWith('/tournament');

  const navItems = [
    {
      id: 'home',
      path: '/',
      label: 'HOME',
      icon: 'https://static.prod-images.emergentagent.com/jobs/c7081c75-67ad-442e-a822-285eeab77103/images/0b745d3fa7c308a918fa18540533ee979e3014b359012eec04453f727a42d2a2.png',
      bgGradient: 'linear-gradient(180deg, #1e90ff 0%, #0066cc 50%, #003d7a 100%)',
      rayPattern: 'radial-gradient(ellipse at center, rgba(255,255,255,0.15) 0%, transparent 70%)',
      isActive: isHomeActive,
      glowColor: 'rgba(30, 144, 255, 0.6)'
    },
    {
      id: 'pronostics',
      path: '/pronostics',
      label: 'PRONOSTICI',
      icon: 'https://static.prod-images.emergentagent.com/jobs/c7081c75-67ad-442e-a822-285eeab77103/images/fd787eb1ebd6fa0170f01cf4c9ad682e8468b76931e4a62ed97a97b0fe6d42ac.png',
      bgGradient: 'linear-gradient(180deg, #4a4a4a 0%, #2d2d2d 50%, #1a1a1a 100%)',
      rayPattern: 'radial-gradient(ellipse at center, rgba(255,255,255,0.1) 0%, transparent 70%)',
      isActive: isPronosticsActive,
      glowColor: 'rgba(74, 222, 128, 0.6)'
    },
    {
      id: 'tornei',
      path: '/pronostics',
      label: 'TORNEI',
      icon: 'https://static.prod-images.emergentagent.com/jobs/c7081c75-67ad-442e-a822-285eeab77103/images/534ab1060c4c5df805985768a43bf7c990b5c7962e597419cc766916378d3cba.png',
      bgGradient: 'linear-gradient(180deg, #dc2626 0%, #991b1b 50%, #7f1d1d 100%)',
      rayPattern: 'radial-gradient(ellipse at center, rgba(255,255,255,0.15) 0%, transparent 70%)',
      isActive: isTorneiActive,
      glowColor: 'rgba(220, 38, 38, 0.6)'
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
          onClick={() => navigate(item.path)}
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
          <div className="relative z-10 flex flex-col items-center justify-center h-full pt-1">
            <motion.img 
              src={item.icon}
              alt={item.label}
              className="object-contain drop-shadow-lg"
              style={{
                height: item.isActive ? '58px' : '52px',
                width: item.isActive ? '58px' : '52px',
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
              className="text-xs font-black tracking-wider mt-1"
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

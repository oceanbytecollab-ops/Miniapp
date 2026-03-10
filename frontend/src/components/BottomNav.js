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

  // Shared button style for consistency
  const buttonBaseClass = "w-1/2 flex items-center justify-center py-3";
  
  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#0a0f1a] border-t border-cyan-500/20 flex safe-area-bottom"
      style={{ height: '90px' }}
      data-testid="bottom-nav"
    >
      {/* Home Button - 50% width */}
      <motion.button
        onClick={() => navigate('/')}
        className={buttonBaseClass}
        whileTap={{ scale: 0.95 }}
        data-testid="nav-home"
      >
        <div 
          className="flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-xl transition-all"
          style={{
            background: isHomeActive 
              ? 'linear-gradient(135deg, #0066cc 0%, #0099ff 100%)' 
              : 'transparent',
            boxShadow: isHomeActive ? '0 4px 15px rgba(0, 102, 204, 0.4)' : 'none'
          }}
        >
          <img 
            src="https://customer-assets.emergentagent.com/job_3ce426cd-26d7-4e41-b292-a512d0b271cf/artifacts/le9hszaj_IMG_1765.png"
            alt="Home"
            className="h-10 w-10 object-contain"
            style={{
              filter: isHomeActive ? 'brightness(1.2)' : 'grayscale(30%) opacity(0.7)'
            }}
          />
          <span 
            className="text-xs font-medium"
            style={{ 
              color: isHomeActive ? '#ffffff' : '#6b7280'
            }}
          >
            Home
          </span>
        </div>
      </motion.button>

      {/* Pronostics Button - 50% width */}
      <motion.button
        onClick={() => navigate('/pronostics')}
        className={buttonBaseClass}
        whileTap={{ scale: 0.95 }}
        data-testid="nav-pronostics"
      >
        <div 
          className="flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-xl transition-all"
          style={{
            background: isPronosticsActive 
              ? 'linear-gradient(135deg, #0066cc 0%, #0099ff 100%)' 
              : 'transparent',
            boxShadow: isPronosticsActive ? '0 4px 15px rgba(0, 102, 204, 0.4)' : 'none'
          }}
        >
          <img 
            src="https://customer-assets.emergentagent.com/job_3ce426cd-26d7-4e41-b292-a512d0b271cf/artifacts/il86xr8t_IMG_1768.png"
            alt="Pronostici"
            className="h-10 w-10 object-contain"
            style={{
              filter: isPronosticsActive ? 'brightness(1.2)' : 'grayscale(30%) opacity(0.7)'
            }}
          />
          <span 
            className="text-xs font-medium"
            style={{ 
              color: isPronosticsActive ? '#ffffff' : '#6b7280'
            }}
          >
            Pronostici
          </span>
        </div>
      </motion.button>
    </nav>
  );
}

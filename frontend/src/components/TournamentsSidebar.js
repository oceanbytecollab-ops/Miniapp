import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// 6 tournaments with icons/images
const tournaments = [
  {
    id: 'australian-open',
    name: 'AO',
    fullName: 'Australian Open',
    bgColor: 'bg-transparent',
    logo: 'https://customer-assets.emergentagent.com/job_court-forecast-3/artifacts/d5kz6vcm_IMG_1716.png',
  },
  {
    id: 'roland-garros',
    name: 'RG',
    fullName: 'Roland Garros',
    bgColor: 'bg-transparent',
    logo: 'https://customer-assets.emergentagent.com/job_court-forecast-3/artifacts/62rlp5eb_IMG_1718.png',
  },
  {
    id: 'wimbledon',
    name: 'W',
    fullName: 'Wimbledon',
    bgColor: 'bg-transparent',
    logo: 'https://customer-assets.emergentagent.com/job_court-forecast-3/artifacts/bakoudrs_IMG_1715.png',
  },
  {
    id: 'monte-carlo',
    name: 'MC',
    fullName: 'ATP Monte Carlo',
    bgColor: 'bg-white',
    logo: 'https://customer-assets.emergentagent.com/job_court-forecast-3/artifacts/soki0d5l_IMG_1721.png',
  },
  {
    id: 'indian-wells',
    name: 'IW',
    fullName: 'Indian Wells',
    bgColor: 'bg-white',
    logo: 'https://customer-assets.emergentagent.com/job_court-forecast-3/artifacts/6r6xmgv2_IMG_1717.webp',
  },
  {
    id: 'miami-open',
    name: 'MI',
    fullName: 'Miami Open',
    bgColor: 'bg-white',
    logo: 'https://customer-assets.emergentagent.com/job_b9f20367-28aa-4111-aeb7-4c1560f93750/artifacts/0bhl65i9_IMG_1849.png',
  },
];

export function TournamentsSidebar({ tournamentsData }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleTournamentClick = (tournamentName) => {
    // Find the tournament in data by name
    const tournament = tournamentsData?.find(t => 
      t.name.toLowerCase().includes(tournamentName.toLowerCase().split(' ')[0])
    );
    
    if (tournament) {
      navigate(`/tournament/${tournament.id}`);
    } else {
      navigate('/pronostics');
    }
    
    setIsOpen(false);
  };

  return (
    <div className="fixed right-0 top-[35%] -translate-y-1/2 z-30" data-testid="tournaments-sidebar-container">
      {/* Toggle Tab - Always visible */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-20 bg-primary rounded-l-xl flex items-center justify-center shadow-lg z-40"
        whileTap={{ scale: 0.95 }}
        data-testid="sidebar-toggle"
        style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
      >
        <span className="text-white text-xs font-bold tracking-wider rotate-180 flex items-center gap-1">
          {isOpen ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
          TORNEI
        </span>
      </motion.button>

      {/* Sidebar Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 py-3 px-2 bg-card/95 backdrop-blur-md rounded-l-xl border border-r-0 border-border shadow-lg max-h-[60vh] overflow-y-auto"
            data-testid="tournaments-sidebar"
          >
            {tournaments.map((tournament, index) => (
              <motion.button
                key={tournament.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleTournamentClick(tournament.fullName)}
                className={`w-12 h-12 rounded-xl ${tournament.bgColor} flex items-center justify-center text-white font-bold text-xs shadow-md hover:scale-110 transition-transform active:scale-95 relative group overflow-hidden`}
                data-testid={`sidebar-tournament-${tournament.id}`}
                title={tournament.fullName}
              >
                {tournament.logo ? (
                  <img 
                    src={tournament.logo} 
                    alt={tournament.fullName}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  tournament.name
                )}
                
                {/* Tooltip */}
                <div className="absolute right-full mr-2 px-2 py-1 bg-popover text-popover-foreground text-xs font-medium rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {tournament.fullName}
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

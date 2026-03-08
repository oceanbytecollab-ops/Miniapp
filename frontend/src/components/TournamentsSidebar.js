import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

// 5 Slam tournaments with icons/images
const tournaments = [
  {
    id: 'australian-open',
    name: 'AO',
    fullName: 'Australian Open',
    color: '#0078D4',
    bgColor: 'bg-blue-600',
  },
  {
    id: 'roland-garros',
    name: 'RG',
    fullName: 'Roland Garros',
    color: '#D35400',
    bgColor: 'bg-orange-700',
  },
  {
    id: 'wimbledon',
    name: 'W',
    fullName: 'Wimbledon',
    color: '#1E8449',
    bgColor: 'bg-green-700',
  },
  {
    id: 'monte-carlo',
    name: 'MC',
    fullName: 'ATP Monte Carlo',
    color: '#E74C3C',
    bgColor: 'bg-red-600',
  },
  {
    id: 'indian-wells',
    name: 'IW',
    fullName: 'Indian Wells',
    color: '#9B59B6',
    bgColor: 'bg-purple-600',
  },
];

export function TournamentsSidebar({ tournamentsData }) {
  const navigate = useNavigate();

  const handleTournamentClick = (tournamentName) => {
    // Find the tournament in data by name
    const tournament = tournamentsData?.find(t => 
      t.name.toLowerCase().includes(tournamentName.toLowerCase().split(' ')[0])
    );
    
    if (tournament) {
      navigate(`/tournament/${tournament.id}`);
    } else {
      // Navigate to pronostics page if not found
      navigate('/pronostics');
    }
  };

  return (
    <motion.div
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.3 }}
      className="fixed right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-2 py-3 px-1.5 bg-card/95 backdrop-blur-md rounded-l-xl border border-r-0 border-border shadow-lg"
      data-testid="tournaments-sidebar"
    >
      {/* Arrow indicator */}
      <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-10 bg-card/95 backdrop-blur-md rounded-l-lg flex items-center justify-center border border-r-0 border-border">
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </div>

      {tournaments.map((tournament, index) => (
        <motion.button
          key={tournament.id}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4 + index * 0.1 }}
          onClick={() => handleTournamentClick(tournament.fullName)}
          className={`w-12 h-12 rounded-xl ${tournament.bgColor} flex items-center justify-center text-white font-bold text-xs shadow-md hover:scale-110 transition-transform active:scale-95 relative group`}
          data-testid={`sidebar-tournament-${tournament.id}`}
          title={tournament.fullName}
        >
          {tournament.name}
          
          {/* Tooltip */}
          <div className="absolute right-full mr-2 px-2 py-1 bg-popover text-popover-foreground text-xs font-medium rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            {tournament.fullName}
          </div>
        </motion.button>
      ))}
    </motion.div>
  );
}

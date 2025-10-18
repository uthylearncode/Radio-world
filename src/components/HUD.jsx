import { motion } from 'framer-motion';
import { Globe, Radio, Users, Wifi } from 'lucide-react';
import { useMemo } from 'react';

export const HUD = ({ stations, activeStation, isPlaying }) => {
  const stats = useMemo(() => {
    const countries = new Set(stations.map(s => s.country)).size;
    const totalVotes = stations.reduce((sum, s) => sum + (s.votes || 0), 0);
    const avgBitrate = Math.round(
      stations.reduce((sum, s) => sum + (s.bitrate || 0), 0) / stations.length
    );

    return {
      countries,
      totalVotes,
      avgBitrate,
      totalStations: stations.length
    };
  }, [stations]);

  return (
    <div className="absolute top-0 left-0 right-0 p-4 pointer-events-none">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="hud-panel"
          >
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-gray-400 uppercase tracking-wider">Countries</span>
            </div>
            <div className="text-2xl font-bold text-white font-mono">{stats.countries}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="hud-panel"
          >
            <div className="flex items-center gap-2 mb-1">
              <Radio className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-gray-400 uppercase tracking-wider">Stations</span>
            </div>
            <div className="text-2xl font-bold text-white font-mono">{stats.totalStations}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="hud-panel"
          >
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-gray-400 uppercase tracking-wider">Total Votes</span>
            </div>
            <div className="text-2xl font-bold text-white font-mono">
              {stats.totalVotes.toLocaleString()}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="hud-panel"
          >
            <div className="flex items-center gap-2 mb-1">
              <Wifi className={`w-4 h-4 ${isPlaying ? 'text-green-400 animate-pulse' : 'text-gray-400'}`} />
              <span className="text-xs text-gray-400 uppercase tracking-wider">Status</span>
            </div>
            <div className={`text-sm font-bold ${isPlaying ? 'text-green-400' : 'text-gray-400'}`}>
              {isPlaying ? 'STREAMING' : 'STANDBY'}
            </div>
          </motion.div>
        </div>

        {activeStation && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="hud-panel mt-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Now Playing</div>
                <div className="text-white font-semibold truncate">{activeStation.name}</div>
                <div className="text-cyan-400 text-sm">{activeStation.country}</div>
              </div>
              {isPlaying && (
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 bg-cyan-400 rounded-full"
                      animate={{
                        height: [8, 16, 8],
                      }}
                      transition={{
                        duration: 0.5,
                        repeat: Infinity,
                        delay: i * 0.1,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};


import { useState, useMemo } from 'react';
import { Search, MapPin, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const StationList = ({ stations, onStationSelect, activeStation }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('all');

  const countries = useMemo(() => {
    const uniqueCountries = [...new Set(stations.map(s => s.country))].filter(Boolean);
    return uniqueCountries.sort();
  }, [stations]);

  const filteredStations = useMemo(() => {
    return stations.filter(station => {
      const matchesSearch = 
        station.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        station.country?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        station.tags?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCountry = selectedCountry === 'all' || station.country === selectedCountry;
      
      return matchesSearch && matchesCountry;
    });
  }, [stations, searchTerm, selectedCountry]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search stations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 neumorphic-inset rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        <select
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
          className="w-full px-4 py-3 neumorphic-inset rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
        >
          <option value="all">All Countries ({stations.length})</option>
          {countries.map(country => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {filteredStations.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8"
            >
              <Radio className="w-12 h-12 mx-auto mb-3 text-gray-600" />
              <p className="text-gray-500">No stations found</p>
            </motion.div>
          ) : (
            filteredStations.map((station, index) => (
              <motion.div
                key={station.stationuuid || index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.02 }}
                onClick={() => onStationSelect(station)}
                className={`
                  neumorphic-card p-3 cursor-pointer transition-all
                  ${activeStation?.stationuuid === station.stationuuid 
                    ? 'ring-2 ring-cyan-500 bg-cyan-500/10' 
                    : 'hover:bg-white/5'
                  }
                `}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                    <Radio className="w-5 h-5 text-white" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white text-sm truncate">
                      {station.name}
                    </h4>
                    <div className="flex items-center gap-1 text-xs text-cyan-400 mt-1">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate">{station.country}</span>
                    </div>
                    {station.tags && (
                      <p className="text-xs text-gray-500 truncate mt-1">
                        {station.tags.split(',').slice(0, 2).join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="flex-shrink-0 text-right">
                    <div className="text-xs text-gray-500">
                      {station.codec}
                    </div>
                    <div className="text-xs text-cyan-400 font-mono">
                      {station.bitrate}k
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};


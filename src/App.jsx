import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Loader2 } from 'lucide-react';
import gsap from 'gsap';
import './App.css';

import { Globe3D } from './components/Globe3D';
import { AudioPlayer } from './components/AudioPlayer';
import { StationList } from './components/StationList';
import { HUD } from './components/HUD';
import { useRadioStations } from './hooks/useRadioStations';

function App() {
  const { stations, loading, error } = useRadioStations();
  const [activeStation, setActiveStation] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const titleRef = useRef(null);

  useEffect(() => {
    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(registration => console.log('SW registered:', registration))
        .catch(error => console.log('SW registration failed:', error));
    }
  }, []);

  useEffect(() => {
    // GSAP animation for title
    if (titleRef.current) {
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: -50 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 1.5, 
          ease: 'power3.out',
          delay: 0.5
        }
      );
    }
  }, [loading]);

  const handleStationSelect = (station) => {
    setActiveStation(station);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Loader2 className="w-16 h-16 text-cyan-400 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Loading Radio Garden</h2>
          <p className="text-gray-400">Discovering worldwide radio stations...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="neumorphic-card p-8 max-w-md text-center"
        >
          <h2 className="text-2xl font-bold text-red-400 mb-2">Error Loading Stations</h2>
          <p className="text-gray-400">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 neumorphic-button rounded-lg text-cyan-400 font-semibold"
          >
            Retry
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen overflow-hidden bg-background relative">
      {/* Header with Title */}
      <div className="absolute top-0 left-0 right-0 z-50 p-6">
        <motion.h1
          ref={titleRef}
          className="text-4xl md:text-5xl font-bold text-center bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent"
          style={{ fontFamily: 'system-ui, sans-serif', letterSpacing: '0.02em' }}
        >
          Radio Garden
        </motion.h1>
      </div>

      {/* HUD Overlay */}
      <div className="absolute top-20 left-0 right-0 z-40">
        <HUD 
          stations={stations} 
          activeStation={activeStation}
          isPlaying={isPlaying}
        />
      </div>

      {/* 3D Globe */}
      <div className="absolute inset-0 z-0">
        <Globe3D 
          stations={stations}
          onStationClick={handleStationSelect}
          activeStation={activeStation}
        />
      </div>

      {/* Mobile Menu Toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="md:hidden fixed top-24 right-4 z-50 neumorphic-button p-3 rounded-full"
      >
        {sidebarOpen ? (
          <X className="w-6 h-6 text-cyan-400" />
        ) : (
          <Menu className="w-6 h-6 text-cyan-400" />
        )}
      </button>

      {/* Sidebar */}
      <AnimatePresence>
        {(sidebarOpen || window.innerWidth >= 768) && (
          <motion.div
            initial={{ x: -400 }}
            animate={{ x: 0 }}
            exit={{ x: -400 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-full md:w-96 z-30 md:z-30"
          >
            <div className="h-full neumorphic-card m-4 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-white/10">
                <h2 className="text-xl font-bold text-white">Radio Stations</h2>
                <p className="text-sm text-gray-400">{stations.length} stations available</p>
              </div>
              <StationList
                stations={stations}
                onStationSelect={handleStationSelect}
                activeStation={activeStation}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Audio Player */}
      <div className="fixed bottom-0 left-0 right-0 z-40 p-4">
        <div className="max-w-2xl mx-auto">
          <AudioPlayer 
            station={activeStation}
            onPlayStateChange={setIsPlaying}
          />
        </div>
      </div>

      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
    </div>
  );
}

export default App;


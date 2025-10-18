import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Radio } from 'lucide-react';
import { motion } from 'framer-motion';

export const AudioPlayer = ({ station, onPlayStateChange }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (station && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      if (onPlayStateChange) onPlayStateChange(false);
      setError(null);
    }
  }, [station]);

  const togglePlay = async () => {
    if (!station || !audioRef.current) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
        if (onPlayStateChange) onPlayStateChange(false);
      } else {
        await audioRef.current.play();
        setIsPlaying(true);
        if (onPlayStateChange) onPlayStateChange(true);
        setError(null);
      }
    } catch (err) {
      console.error('Playback error:', err);
      setError('Failed to play stream');
      setIsPlaying(false);
      if (onPlayStateChange) onPlayStateChange(false);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (newVolume > 0) {
      setIsMuted(false);
    }
  };

  if (!station) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="neumorphic-card p-6 text-center"
      >
        <Radio className="w-12 h-12 mx-auto mb-3 text-cyan-500/50" />
        <p className="text-gray-400">Select a station to start listening</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="neumorphic-card p-6"
    >
      <audio
        ref={audioRef}
        src={station.url_resolved}
        onError={() => setError('Stream unavailable')}
      />

      <div className="flex items-center gap-4 mb-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={togglePlay}
          className="neumorphic-button w-14 h-14 rounded-full flex items-center justify-center"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 text-cyan-400" />
          ) : (
            <Play className="w-6 h-6 text-cyan-400 ml-1" />
          )}
        </motion.button>

        <div className="flex-1">
          <h3 className="font-bold text-white text-lg truncate">{station.name}</h3>
          <p className="text-cyan-400 text-sm">{station.country}</p>
          {station.tags && (
            <p className="text-gray-500 text-xs truncate">{station.tags.split(',').slice(0, 3).join(', ')}</p>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-2 bg-red-500/20 border border-red-500/50 rounded text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={toggleMute}
          className="neumorphic-button-sm p-2 rounded-lg"
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 text-gray-400" />
          ) : (
            <Volume2 className="w-5 h-5 text-cyan-400" />
          )}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          className="flex-1 volume-slider"
        />

        <span className="text-cyan-400 text-sm font-mono w-12 text-right">
          {Math.round((isMuted ? 0 : volume) * 100)}%
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <div className="neumorphic-inset p-2 rounded">
          <div className="text-gray-500">Codec</div>
          <div className="text-white font-mono">{station.codec || 'N/A'}</div>
        </div>
        <div className="neumorphic-inset p-2 rounded">
          <div className="text-gray-500">Bitrate</div>
          <div className="text-white font-mono">{station.bitrate || 'N/A'} kbps</div>
        </div>
        <div className="neumorphic-inset p-2 rounded">
          <div className="text-gray-500">Votes</div>
          <div className="text-white font-mono">{station.votes || 0}</div>
        </div>
      </div>
    </motion.div>
  );
};


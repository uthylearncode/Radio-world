import { useState, useEffect } from 'react';

export const useRadioStations = () => {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStations = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://fi1.api.radio-browser.info/json/stations?limit=100&order=votes&reverse=true&hidebroken=true');
        
        if (!response.ok) {
          throw new Error('Failed to fetch radio stations');
        }
        
        const data = await response.json();
        
        // Filter stations with valid coordinates and stream URLs
        const validStations = data.filter(station => 
          station.geo_lat && 
          station.geo_long && 
          station.url_resolved &&
          station.lastcheckok === 1
        );
        
        setStations(validStations);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching radio stations:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStations();
  }, []);

  return { stations, loading, error };
};


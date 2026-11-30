import { useState, useCallback } from 'react';

export function useGeolocation() {
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser. Please select your location on the map.');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
          accuracy: Math.round(position.coords.accuracy),
        });
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError('GPS permission denied. Please click on the Kalaburagi map below to set the exact pothole location.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setError('GPS signal unavailable. Please select the location manually on the map.');
        } else if (err.code === err.TIMEOUT) {
          setError('GPS request timed out. Please try again or pick the location on the map.');
        } else {
          setError('Unable to fetch GPS coordinates. Please select the location manually on the map.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    coords,
    loading,
    error,
    requestLocation,
    clearError,
  };
}

import { useState, useEffect } from "react";

const KEY = "travel_saved_trips";

export function useSavedTrips() {
  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(saved));
  }, [saved]);

  function saveTrip(destination, costs, params) {
    const trip = {
      id: `${destination.id}_${Date.now()}`,
      destinationId: destination.id,
      name: destination.name,
      country: destination.country,
      emoji: destination.emoji,
      costs,
      params,
      savedAt: new Date().toISOString(),
    };
    setSaved((prev) => {
      const exists = prev.find((t) => t.destinationId === destination.id);
      if (exists) return prev;
      return [trip, ...prev];
    });
  }

  function removeTrip(id) {
    setSaved((prev) => prev.filter((t) => t.id !== id));
  }

  function isSaved(destinationId) {
    return saved.some((t) => t.destinationId === destinationId);
  }

  return { saved, saveTrip, removeTrip, isSaved };
}

import { AIRPORTS, getMonthIndex } from "../data/destinations";

// Flight cost multiplier by departure airport region
const REGION_FLIGHT_MULT = {
  "west-eu": 1.0,
  "south-eu": 1.0,
  "north-eu": 0.9,
  "central-eu": 0.92,
  "east-eu": 1.1,
  gulf: 1.2,
  "north-am": 1.3,
  "south-am": 1.4,
};

// Additional distance/direction premium per destination continent from EU
const DEST_DISTANCE_MULT = {
  Europe: 1.0,
  Africa: 1.15,
  Asia: 1.4,
  Americas: 1.6,
  Oceania: 2.0,
};

export function estimateTripCost(destination, params) {
  const { budget, nights, departureAirport, tripType } = params;
  const airport = AIRPORTS[departureAirport];
  const regionMult = airport ? REGION_FLIGHT_MULT[airport.region] || 1.0 : 1.0;
  const airportMult = airport ? airport.multiplier : 1.0;
  const distMult = DEST_DISTANCE_MULT[destination.continent] || 1.0;

  const flightCost = Math.round(
    destination.costs.flightBase * regionMult * airportMult * distMult
  );

  // Hotel cost: adjust for trip type (luxury adds 50%, backpacking -30%)
  let hotelMult = 1.0;
  if (tripType === "Luxury") hotelMult = 1.8;
  else if (tripType === "Backpacking") hotelMult = 0.55;
  else if (tripType === "Budget") hotelMult = 0.7;

  const hotelCost = Math.round(destination.costs.hotelPerNight * hotelMult * nights);
  const foodCost = Math.round(destination.costs.foodPerDay * nights);
  const transportCost = Math.round(destination.costs.transportPerDay * nights);
  const activitiesCost = destination.costs.activitiesTotal;

  const total = flightCost + hotelCost + foodCost + transportCost + activitiesCost;

  return {
    flight: flightCost,
    hotel: hotelCost,
    food: foodCost,
    transport: transportCost,
    activities: activitiesCost,
    total,
    perDay: Math.round(total / nights),
    fits: total <= (budget || Infinity),
    budgetLeft: (budget || 0) - total,
  };
}

export function getAffordableDestinations(destinations, params) {
  const { budget, nights, departureAirport, startDate, tripTypes } = params;

  return destinations
    .map((dest) => {
      const costs = estimateTripCost(dest, { budget, nights, departureAirport, tripType: tripTypes?.[0] });
      const monthIdx = getMonthIndex(startDate);
      const crowdLevel = dest.crowds.months[monthIdx];
      const weatherLevel = dest.weather.months[monthIdx];

      return { ...dest, costs, crowdLevel, weatherLevel, monthIdx };
    })
    .filter((dest) => {
      if (budget && dest.costs.total > budget) return false;
      if (tripTypes?.length > 0) {
        const hasMatch = tripTypes.some((t) => dest.types.includes(t));
        if (!hasMatch) return false;
      }
      return true;
    })
    .sort((a, b) => computeValueScore(b) - computeValueScore(a));
}

export function computeValueScore(dest) {
  if (!dest.costs || !dest.crowdLevel || !dest.weatherLevel) return 5;

  const { total, perDay } = dest.costs;

  // Cost efficiency (cheaper = better score, scale 0-10)
  const costScore = Math.max(0, 10 - (perDay / 100) * 5);

  // Weather quality (1-4 → 0-10)
  const weatherScore = ((dest.weatherLevel - 1) / 3) * 10;

  // Crowd penalty (1=low, 4=extreme) — crowds reduce enjoyment
  const crowdScore = ((4 - dest.crowdLevel) / 3) * 10;

  // Variety: more trip types = more versatile destination
  const typeScore = Math.min(10, (dest.types.length / 6) * 10);

  // Weighted formula
  const score = costScore * 0.35 + weatherScore * 0.30 + crowdScore * 0.20 + typeScore * 0.15;

  return Math.min(10, Math.max(0, score));
}

// "Cheaper nearby dates" — shift departure by ±1..3 days and compare flight costs
export function getCheaperDates(destination, params, maxShift = 3) {
  const baseCosts = estimateTripCost(destination, params);
  const results = [];

  for (let shift = -maxShift; shift <= maxShift; shift++) {
    if (shift === 0) continue;
    const newDate = new Date(params.startDate);
    newDate.setDate(newDate.getDate() + shift);
    const altParams = { ...params, startDate: newDate.toISOString().split("T")[0] };
    const altCosts = estimateTripCost(destination, altParams);

    // Simulate ~10-15% variation in flight cost based on day of week
    const dow = newDate.getDay();
    const dowMult = [1.0, 0.85, 0.88, 0.82, 0.9, 1.1, 1.05][dow]; // Sun-Sat
    const adjustedFlight = Math.round(altCosts.flight * dowMult);
    const savings = baseCosts.flight - adjustedFlight;

    if (savings > 20) {
      results.push({
        date: altParams.startDate,
        shift,
        savings,
        newFlight: adjustedFlight,
        label: shift > 0 ? `+${shift} days` : `${shift} days`,
      });
    }
  }

  return results.sort((a, b) => b.savings - a.savings).slice(0, 2);
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLng = (lng2 - lng1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) *
    Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

export function getNearbyCheaperAirports(selectedCode, airports, thresholdKm = 400) {
  const selected = airports[selectedCode];
  if (!selected?.lat) return [];

  return Object.entries(airports)
    .filter(([code, info]) => {
      if (code === selectedCode) return false;
      if (!info.lat || info.multiplier >= selected.multiplier) return false;
      return haversineKm(selected.lat, selected.lng, info.lat, info.lng) <= thresholdKm;
    })
    .map(([code, info]) => ({
      code,
      name: info.name,
      distanceKm: Math.round(haversineKm(selected.lat, selected.lng, info.lat, info.lng)),
      savingsPct: Math.round(((selected.multiplier - info.multiplier) / selected.multiplier) * 100),
    }))
    .sort((a, b) => b.savingsPct - a.savingsPct)
    .slice(0, 3);
}

export function getBudgetPools(destinations, params) {
  const pools = [
    { label: "Under €300", max: 300 },
    { label: "Under €500", max: 500 },
    { label: "Under €800", max: 800 },
    { label: "Under €1,200", max: 1200 },
    { label: "Under €2,000", max: 2000 },
    { label: "Luxury (€2,000+)", max: Infinity, min: 2000 },
  ];

  return pools.map((pool) => ({
    ...pool,
    destinations: destinations
      .map((dest) => ({
        ...dest,
        costs: estimateTripCost(dest, params),
      }))
      .filter((dest) => {
        const t = dest.costs.total;
        return t <= pool.max && t >= (pool.min || 0);
      })
      .slice(0, 6),
  })).filter((pool) => pool.destinations.length > 0);
}

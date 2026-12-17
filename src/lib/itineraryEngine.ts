import { CityName, PlaceRecord, TravelInterest, parsePlacesCsv } from '../data/placesData';

export interface ScoredPlace extends PlaceRecord {
  valueScore: number;
}

export interface ScheduledStop extends ScoredPlace {
  startTime: string;
  endTime: string;
  travelBufferMinutes: number;
}

export interface ItineraryResult {
  city: CityName;
  interest: TravelInterest;
  totalBudget: number;
  totalCost: number;
  remainingBudget: number;
  availableHours: number;
  utilizedHours: number;
  schedule: ScheduledStop[];
}

const START_OF_DAY_MINUTES = 9 * 60; // 09:00 AM
const TRAVEL_BUFFER_MINUTES = 15;

export function formatMinutesToTime(totalMinutesFromMidnight: number): string {
  const hours24 = Math.floor(totalMinutesFromMidnight / 60) % 24;
  const minutes = totalMinutesFromMidnight % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  let hours12 = hours24 % 12;
  if (hours12 === 0) hours12 = 12;
  return `${String(hours12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function loadPlacesByCityAndInterest(
  city: CityName,
  interest: TravelInterest
): ScoredPlace[] {
  const allPlaces = parsePlacesCsv();

  const filtered = allPlaces
    .filter((place) => place.city.toLowerCase() === city.toLowerCase())
    .map((place) => {
      let score = (place.rating * 10.0) / Math.max(place.cost, 1.0);
      if (interest !== 'All' && place.category.toLowerCase() === interest.toLowerCase()) {
        score += 5.0;
      }
      return {
        ...place,
        valueScore: Math.round(score * 100) / 100,
      };
    });

  filtered.sort((a, b) => {
    if (b.valueScore !== a.valueScore) return b.valueScore - a.valueScore;
    if (b.rating !== a.rating) return b.rating - a.rating;
    if (a.cost !== b.cost) return a.cost - b.cost;
    return a.name.localeCompare(b.name);
  });

  return filtered;
}

export function generateItinerary(
  city: CityName,
  budget: number,
  availableHours: number,
  interest: TravelInterest
): ItineraryResult {
  const sortedPlaces = loadPlacesByCityAndInterest(city, interest);
  const maxMinutes = Math.round(availableHours * 60);
  let remainingBudget = budget;
  let usedMinutes = 0;

  // Group places by geographical zone
  const zoneMap = new Map<string, ScoredPlace[]>();
  for (const place of sortedPlaces) {
    const existing = zoneMap.get(place.zone) ?? [];
    existing.push(place);
    zoneMap.set(place.zone, existing);
  }

  // Order zones by best feasible valueScore in that zone
  const orderedZones = Array.from(zoneMap.entries()).sort(([, placesA], [, placesB]) => {
    const bestA = getBestFeasibleScore(placesA, budget, maxMinutes);
    const bestB = getBestFeasibleScore(placesB, budget, maxMinutes);
    return bestB - bestA;
  });

  const schedule: ScheduledStop[] = [];

  for (const [, zonePlaces] of orderedZones) {
    const sortedZonePlaces = [...zonePlaces].sort((a, b) => {
      if (b.valueScore !== a.valueScore) return b.valueScore - a.valueScore;
      if (b.rating !== a.rating) return b.rating - a.rating;
      return a.cost - b.cost;
    });

    for (const place of sortedZonePlaces) {
      const buffer = schedule.length === 0 ? 0 : TRAVEL_BUFFER_MINUTES;
      const visitMinutes = Math.round(place.hours * 60);

      const fitsBudget = place.cost <= remainingBudget + 1e-6;
      const fitsTime = usedMinutes + buffer + visitMinutes <= maxMinutes;

      if (fitsBudget && fitsTime) {
        const startMinute = START_OF_DAY_MINUTES + usedMinutes + buffer;
        const endMinute = startMinute + visitMinutes;

        schedule.push({
          ...place,
          startTime: formatMinutesToTime(startMinute),
          endTime: formatMinutesToTime(endMinute),
          travelBufferMinutes: buffer,
        });

        remainingBudget -= place.cost;
        usedMinutes += buffer + visitMinutes;
      }
    }
  }

  const totalCost = Math.round((budget - remainingBudget) * 100) / 100;
  const safeRemaining = Math.round(remainingBudget * 100) / 100;
  const utilizedHours = Math.round((usedMinutes / 60) * 100) / 100;

  return {
    city,
    interest,
    totalBudget: budget,
    totalCost,
    remainingBudget: safeRemaining,
    availableHours,
    utilizedHours,
    schedule,
  };
}

function getBestFeasibleScore(
  places: ScoredPlace[],
  budget: number,
  maxMinutes: number
): number {
  let best = -1;
  for (const place of places) {
    const visitMinutes = Math.round(place.hours * 60);
    if (place.cost <= budget + 1e-6 && visitMinutes <= maxMinutes) {
      if (place.valueScore > best) {
        best = place.valueScore;
      }
    }
  }
  return best;
}

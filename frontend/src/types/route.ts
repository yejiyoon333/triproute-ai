
export interface RouteLocation {
  id: string;
  latitude: number;
  longitude: number;
}

export type RouteMode = "walking";

export interface RouteSegmentData {
  fromPlaceId: string;
  toPlaceId: string;

  mode: RouteMode;

  distanceMeters: number;
  durationSeconds: number;
  cost: number;

  geometry: [number, number][];
}

export interface WalkingRouteResponse {
  mode: RouteMode;

  totalDistanceMeters: number;
  totalDurationSeconds: number;
  totalCost: number;

  segments: RouteSegmentData[];
}

export interface DailyRoute {
  tripId: string;
  dayNumber: number;

  signature: string;

  data: WalkingRouteResponse;

  calculatedAt: string;
}

export function createRouteSignature(
  locations: RouteLocation[]
): string {
  return JSON.stringify(
    locations.map((location) => [
      location.id,
      location.latitude,
      location.longitude,
    ])
  );
}

export function formatDistance(
  meters: number
): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }

  return `${(meters / 1000).toFixed(2)} km`;
}

export function formatTravelDuration(
  seconds: number
): string {
  const minutes = Math.ceil(seconds / 60);

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (hours === 0) {
    return `${remaining} min`;
  }

  if (remaining === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remaining}m`;
}

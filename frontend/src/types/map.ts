
import type { SavedPlace } from "./place";

export type MapViewMode = "day" | "all";

export interface MapPlace extends SavedPlace {
  latitude: number;
  longitude: number;
  order?: number;
}

export function hasCoordinates(
  place: SavedPlace
): place is SavedPlace & {
  latitude: number;
  longitude: number;
} {
  return (
    typeof place.latitude === "number" &&
    typeof place.longitude === "number" &&
    Number.isFinite(place.latitude) &&
    Number.isFinite(place.longitude) &&
    place.latitude >= -90 &&
    place.latitude <= 90 &&
    place.longitude >= -180 &&
    place.longitude <= 180
  );
}

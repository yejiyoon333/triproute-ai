
import type { PlaceCategory } from "./place";

export interface GeocodingResult {
  id: string;

  name: string;
  address: string;

  latitude: number;
  longitude: number;

  category: PlaceCategory;

  osmType: string | null;
  osmId: number | null;
  osmUrl: string | null;
}

export interface PlaceSearchResponse {
  query: string;
  destination: string;

  count: number;

  results: GeocodingResult[];
}

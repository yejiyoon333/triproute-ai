
export type PlaceCategory =
  | "attraction"
  | "restaurant"
  | "cafe"
  | "shopping"
  | "hotel"
  | "transportation"
  | "other";

export type PlaceSource =
  | "manual"
  | "google_maps"
  | "google_takeout";

export interface PlaceFolder {
  id: string;
  tripId: string;
  name: string;
  createdAt: string;
}

export interface SavedPlace {
  id: string;
  tripId: string;
  folderId: string | null;

  name: string;
  address: string;
  category: PlaceCategory;
  notes: string;

  latitude?: number;
  longitude?: number;

  googlePlaceId?: string;
  googleMapsUrl?: string;

  source: PlaceSource;

  estimatedStayMinutes: number;

  createdAt: string;
  updatedAt: string;
}

export interface CreatePlaceInput {
  tripId: string;
  folderId: string | null;

  name: string;
  address: string;
  category: PlaceCategory;
  notes: string;

  latitude?: number;
  longitude?: number;

  googlePlaceId?: string;
  googleMapsUrl?: string;

  source: PlaceSource;

  estimatedStayMinutes: number;
}

export const PLACE_CATEGORIES: {
  value: PlaceCategory;
  label: string;
}[] = [
  { value: "attraction", label: "Attraction" },
  { value: "restaurant", label: "Restaurant" },
  { value: "cafe", label: "Cafe" },
  { value: "shopping", label: "Shopping" },
  { value: "hotel", label: "Hotel" },
  { value: "transportation", label: "Transportation" },
  { value: "other", label: "Other" },
];

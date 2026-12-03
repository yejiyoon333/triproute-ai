
export type TransportMode =
  | "walking"
  | "bus"
  | "subway";

export type OptimizationPreference =
  | "fastest"
  | "cheapest"
  | "balanced";

export interface TransportPreferences {
  walkingThreshold: number;
  allowedModes: TransportMode[];
  optimizationPreference: OptimizationPreference;
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  transportPreferences?: TransportPreferences;
}

export interface CreateTripInput {
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
}

export interface TripDay {
  dayNumber: number;
  date: string;
}

export const DEFAULT_TRANSPORT_PREFERENCES: TransportPreferences = {
  walkingThreshold: 15,
  allowedModes: ["walking", "bus", "subway"],
  optimizationPreference: "balanced",
};

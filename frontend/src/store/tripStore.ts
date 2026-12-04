import { create } from "zustand";
import { persist } from "zustand/middleware";
import { usePlaceStore } from "./placeStore";
import { useItineraryStore } from "./itineraryStore";
import { useRouteStore } from "./routeStore";


import type {
  Trip,
  CreateTripInput,
  TransportPreferences,
} from "../types/trip";

import {
  DEFAULT_TRANSPORT_PREFERENCES,
} from "../types/trip";

interface TripStore {
  trips: Trip[];

  addTrip: (input: CreateTripInput) => void;

  deleteTrip: (id: string) => void;

  updateTransportPreferences: (
    tripId: string,
    preferences: Partial<TransportPreferences>
  ) => void;
}

export const useTripStore = create<TripStore>()(
  persist(
    (set) => ({
      trips: [],

      addTrip: (input) => {
        const newTrip: Trip = {
          id: crypto.randomUUID(),
          ...input,
          createdAt: new Date().toISOString(),

          transportPreferences: {
            ...DEFAULT_TRANSPORT_PREFERENCES,
            allowedModes: [
              ...DEFAULT_TRANSPORT_PREFERENCES.allowedModes,
            ],
          },
        };

        set((state) => ({
          trips: [newTrip, ...state.trips],
        }));
      },

deleteTrip: (id) => {
  useRouteStore
    .getState()
    .clearTripRoutes(id);

  useItineraryStore
    .getState()
    .deleteTripItinerary(id);

  usePlaceStore
    .getState()
    .deleteTripData(id);

  set((state) => ({
    trips: state.trips.filter(
      (trip) => trip.id !== id
    ),
  }));
},

      updateTransportPreferences: (
        tripId,
        preferences
      ) => {
        set((state) => ({
          trips: state.trips.map((trip) =>
            trip.id === tripId
              ? {
                  ...trip,
                  transportPreferences: {
                    ...DEFAULT_TRANSPORT_PREFERENCES,
                    ...trip.transportPreferences,
                    ...preferences,
                  },
                }
              : trip
          ),
        }));
      },
    }),

    {
      name: "triproute-trips",
    }
  )
);

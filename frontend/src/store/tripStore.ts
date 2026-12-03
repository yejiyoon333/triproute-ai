
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Trip, CreateTripInput } from "../types/trip";

interface TripStore {
  trips: Trip[];
  addTrip: (input: CreateTripInput) => void;
  deleteTrip: (id: string) => void;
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
        };

        set((state) => ({
          trips: [newTrip, ...state.trips],
        }));
      },

      deleteTrip: (id) => {
        set((state) => ({
          trips: state.trips.filter(
            (trip) => trip.id !== id
          ),
        }));
      },
    }),
    {
      name: "triproute-trips",
    }
  )
);

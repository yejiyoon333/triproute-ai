
import { create } from "zustand";

import type {
  DailyRoute,
} from "../types/route";

interface RouteStore {
  routes: DailyRoute[];

  saveRoute: (route: DailyRoute) => void;

  clearRoute: (
    tripId: string,
    dayNumber: number
  ) => void;

  clearTripRoutes: (
    tripId: string
  ) => void;
}

export const useRouteStore =
  create<RouteStore>()((set) => ({
    routes: [],

    saveRoute: (route) => {
      set((state) => ({
        routes: [
          ...state.routes.filter(
            (item) =>
              !(
                item.tripId === route.tripId &&
                item.dayNumber === route.dayNumber
              )
          ),
          route,
        ],
      }));
    },

    clearRoute: (tripId, dayNumber) => {
      set((state) => ({
        routes: state.routes.filter(
          (item) =>
            !(
              item.tripId === tripId &&
              item.dayNumber === dayNumber
            )
        ),
      }));
    },

    clearTripRoutes: (tripId) => {
      set((state) => ({
        routes: state.routes.filter(
          (item) => item.tripId !== tripId
        ),
      }));
    },
  }));

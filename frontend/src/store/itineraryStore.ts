
import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  ItineraryItem,
  AssignPlaceInput,
  MoveDirection,
} from "../types/itinerary";

interface ItineraryStore {
  items: ItineraryItem[];

  assignPlace: (input: AssignPlaceInput) => void;

  removeItem: (itemId: string) => void;

  moveItem: (
    itemId: string,
    direction: MoveDirection
  ) => void;

  removePlaceFromItinerary: (
    placeId: string
  ) => void;

  deleteTripItinerary: (
    tripId: string
  ) => void;

  clearDay: (
    tripId: string,
    dayNumber: number
  ) => void;
}

export const useItineraryStore =
  create<ItineraryStore>()(
    persist(
      (set) => ({
        items: [],

        assignPlace: (input) => {
          if (
            !Number.isInteger(input.dayNumber) ||
            input.dayNumber < 1
          ) {
            return;
          }

          set((state) => {
            const existingItem = state.items.find(
              (item) =>
                item.tripId === input.tripId &&
                item.placeId === input.placeId
            );

            if (
              existingItem?.dayNumber === input.dayNumber
            ) {
              return state;
            }

            const newItem: ItineraryItem = {
              id:
                existingItem?.id ??
                crypto.randomUUID(),

              tripId: input.tripId,
              placeId: input.placeId,
              dayNumber: input.dayNumber,

              createdAt:
                existingItem?.createdAt ??
                new Date().toISOString(),
            };

            const remainingItems = state.items.filter(
              (item) =>
                !(
                  item.tripId === input.tripId &&
                  item.placeId === input.placeId
                )
            );

            return {
              items: [...remainingItems, newItem],
            };
          });
        },

        removeItem: (itemId) => {
          set((state) => ({
            items: state.items.filter(
              (item) => item.id !== itemId
            ),
          }));
        },

        moveItem: (itemId, direction) => {
          set((state) => {
            const currentItem = state.items.find(
              (item) => item.id === itemId
            );

            if (!currentItem) return state;

            const dayItems = state.items.filter(
              (item) =>
                item.tripId === currentItem.tripId &&
                item.dayNumber === currentItem.dayNumber
            );

            const currentIndex = dayItems.findIndex(
              (item) => item.id === itemId
            );

            const targetIndex =
              direction === "up"
                ? currentIndex - 1
                : currentIndex + 1;

            if (
              targetIndex < 0 ||
              targetIndex >= dayItems.length
            ) {
              return state;
            }

            const targetItem = dayItems[targetIndex];

            const updatedItems = [...state.items];

            const firstIndex = updatedItems.findIndex(
              (item) => item.id === itemId
            );

            const secondIndex = updatedItems.findIndex(
              (item) => item.id === targetItem.id
            );

            [
              updatedItems[firstIndex],
              updatedItems[secondIndex],
            ] = [
              updatedItems[secondIndex],
              updatedItems[firstIndex],
            ];

            return {
              items: updatedItems,
            };
          });
        },

        removePlaceFromItinerary: (placeId) => {
          set((state) => ({
            items: state.items.filter(
              (item) => item.placeId !== placeId
            ),
          }));
        },

        deleteTripItinerary: (tripId) => {
          set((state) => ({
            items: state.items.filter(
              (item) => item.tripId !== tripId
            ),
          }));
        },

        clearDay: (tripId, dayNumber) => {
          set((state) => ({
            items: state.items.filter(
              (item) =>
                !(
                  item.tripId === tripId &&
                  item.dayNumber === dayNumber
                )
            ),
          }));
        },
      }),

      {
        name: "triproute-itinerary",
      }
    )
  );

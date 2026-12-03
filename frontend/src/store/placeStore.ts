import { useItineraryStore } from "./itineraryStore";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  PlaceFolder,
  SavedPlace,
  CreatePlaceInput,
} from "../types/place";

interface PlaceStore {
  folders: PlaceFolder[];
  places: SavedPlace[];

  addFolder: (
    tripId: string,
    name: string
  ) => void;

  renameFolder: (
    folderId: string,
    name: string
  ) => void;

  deleteFolder: (folderId: string) => void;

  addPlace: (input: CreatePlaceInput) => void;

  updatePlace: (
    placeId: string,
    input: Partial<Omit<CreatePlaceInput, "tripId">>
  ) => void;

  deletePlace: (placeId: string) => void;

  movePlace: (
    placeId: string,
    folderId: string | null
  ) => void;

  deleteTripData: (tripId: string) => void;
}

export const usePlaceStore = create<PlaceStore>()(
  persist(
    (set) => ({
      folders: [],
      places: [],

      addFolder: (tripId, name) => {
        const cleanName = name.trim();

        if (!cleanName) return;

        set((state) => ({
          folders: [
            ...state.folders,
            {
              id: crypto.randomUUID(),
              tripId,
              name: cleanName,
              createdAt: new Date().toISOString(),
            },
          ],
        }));
      },

      renameFolder: (folderId, name) => {
        if (!name.trim()) return;

        set((state) => ({
          folders: state.folders.map((folder) =>
            folder.id === folderId
              ? {
                  ...folder,
                  name: name.trim(),
                }
              : folder
          ),
        }));
      },

      deleteFolder: (folderId) => {
        set((state) => ({
          folders: state.folders.filter(
            (folder) => folder.id !== folderId
          ),

          places: state.places.map((place) =>
            place.folderId === folderId
              ? {
                  ...place,
                  folderId: null,
                  updatedAt: new Date().toISOString(),
                }
              : place
          ),
        }));
      },

      addPlace: (input) => {
        if (!input.name.trim()) return;

        const now = new Date().toISOString();

        const newPlace: SavedPlace = {
          ...input,
          id: crypto.randomUUID(),
          name: input.name.trim(),
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          places: [...state.places, newPlace],
        }));
      },

      updatePlace: (placeId, input) => {
        set((state) => ({
          places: state.places.map((place) =>
            place.id === placeId
              ? {
                  ...place,
                  ...input,
                  updatedAt: new Date().toISOString(),
                }
              : place
          ),
        }));
      },

deletePlace: (placeId) => {
  useItineraryStore
    .getState()
    .removePlaceFromItinerary(placeId);

  set((state) => ({
    places: state.places.filter(
      (place) => place.id !== placeId
    ),
  }));
},

      movePlace: (placeId, folderId) => {
        set((state) => ({
          places: state.places.map((place) =>
            place.id === placeId
              ? {
                  ...place,
                  folderId,
                  updatedAt: new Date().toISOString(),
                }
              : place
          ),
        }));
      },

      deleteTripData: (tripId) => {
        set((state) => ({
          folders: state.folders.filter(
            (folder) => folder.tripId !== tripId
          ),

          places: state.places.filter(
            (place) => place.tripId !== tripId
          ),
        }));
      },
    }),

    {
      name: "triproute-places",
    }
  )
);

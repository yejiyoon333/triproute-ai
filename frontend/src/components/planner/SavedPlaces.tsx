
import { useState } from "react";

import {
  FolderOpen,
  FolderPlus,
  Folder,
  Plus,
  Search,
  MapPin,
  Pencil,
  Trash2,
  Layers,
  Clock3,
  Landmark,
  Utensils,
  Coffee,
  ShoppingBag,
  Hotel,
  TrainFront,
} from "lucide-react";

import { usePlaceStore } from "../../store/placeStore";

import type {
  PlaceFolder,
  SavedPlace,
  CreatePlaceInput,
} from "../../types/place";

import type { TripDay } from "../../types/trip";

import {
  PLACE_CATEGORIES,
} from "../../types/place";

import FolderModal from "./FolderModal";
import PlaceModal from "./PlaceModal";
import AssignDaySelect from "./AssignDaySelect";
import DraggablePlace from "./DraggablePlace";

interface SavedPlacesProps {
  tripId: string;
  days: TripDay[];
}

const categoryIcons = {
  attraction: Landmark,
  restaurant: Utensils,
  cafe: Coffee,
  shopping: ShoppingBag,
  hotel: Hotel,
  transportation: TrainFront,
  other: MapPin,
};

export default function SavedPlaces({
  tripId,
  days,
}: SavedPlacesProps) {
  const [selectedFolder, setSelectedFolder] =
    useState("all");

  const [search, setSearch] = useState("");

  const [showFolderModal, setShowFolderModal] =
    useState(false);

  const [editingFolder, setEditingFolder] =
    useState<PlaceFolder | undefined>();

  const [showPlaceModal, setShowPlaceModal] =
    useState(false);

  const [editingPlace, setEditingPlace] =
    useState<SavedPlace | undefined>();

  // Zustand Store

  const allFolders = usePlaceStore(
    (state) => state.folders
  );

  const allPlaces = usePlaceStore(
    (state) => state.places
  );

  const addFolder = usePlaceStore(
    (state) => state.addFolder
  );

  const renameFolder = usePlaceStore(
    (state) => state.renameFolder
  );

  const deleteFolder = usePlaceStore(
    (state) => state.deleteFolder
  );

  const addPlace = usePlaceStore(
    (state) => state.addPlace
  );

  const updatePlace = usePlaceStore(
    (state) => state.updatePlace
  );

  const deletePlace = usePlaceStore(
    (state) => state.deletePlace
  );

  const movePlace = usePlaceStore(
    (state) => state.movePlace
  );

  // Filter data by trip

  const folders = allFolders.filter(
    (folder) => folder.tripId === tripId
  );

  const places = allPlaces.filter(
    (place) => place.tripId === tripId
  );

  const uncategorizedCount = places.filter(
    (place) => place.folderId === null
  ).length;

  // Filter places by folder and search query

  const filteredPlaces = places.filter((place) => {
    const matchesFolder =
      selectedFolder === "all" ||
      (
        selectedFolder === "uncategorized" &&
        place.folderId === null
      ) ||
      place.folderId === selectedFolder;

    const query = search.trim().toLowerCase();

    const matchesSearch =
      place.name.toLowerCase().includes(query) ||
      place.address.toLowerCase().includes(query) ||
      place.notes.toLowerCase().includes(query);

    return matchesFolder && matchesSearch;
  });

  // Folder management

  const openNewFolder = () => {
    setEditingFolder(undefined);
    setShowFolderModal(true);
  };

  const openEditFolder = (folder: PlaceFolder) => {
    setEditingFolder(folder);
    setShowFolderModal(true);
  };

  const handleFolderSave = (name: string) => {
    if (editingFolder) {
      renameFolder(editingFolder.id, name);
    } else {
      addFolder(tripId, name);
    }
  };

  const handleFolderDelete = (
    folder: PlaceFolder
  ) => {
    const confirmed = window.confirm(
      `Delete "${folder.name}"? Saved places will be moved to Uncategorized.`
    );

    if (!confirmed) return;

    deleteFolder(folder.id);

    if (selectedFolder === folder.id) {
      setSelectedFolder("all");
    }
  };

  // Place management

  const openNewPlace = () => {
    setEditingPlace(undefined);
    setShowPlaceModal(true);
  };

  const openEditPlace = (place: SavedPlace) => {
    setEditingPlace(place);
    setShowPlaceModal(true);
  };

  const handlePlaceSave = (
    input: CreatePlaceInput
  ) => {
    if (editingPlace) {
      const {
        tripId: inputTripId,
        ...changes
      } = input;

      if (inputTripId !== tripId) return;

      updatePlace(editingPlace.id, changes);
    } else {
      addPlace(input);
    }
  };

  const handlePlaceDelete = (
    place: SavedPlace
  ) => {
    if (
      window.confirm(`Delete "${place.name}"?`)
    ) {
      deletePlace(place.id);
    }
  };

  // Folder helper functions

  const getFolderName = (
    folderId: string | null
  ) => {
    return (
      folders.find(
        (folder) => folder.id === folderId
      )?.name ?? "Uncategorized"
    );
  };

  const defaultFolderId = folders.some(
    (folder) => folder.id === selectedFolder
  )
    ? selectedFolder
    : null;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6">

      {/* Header */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <div>
          <h2 className="text-xl font-semibold">
            Saved Places
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {places.length} saved places
          </p>
        </div>

        <div className="flex gap-2">

          <button
            type="button"
            onClick={openNewFolder}
            title="New folder"
            aria-label="New folder"
            className="cursor-pointer rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
          >
            <FolderPlus className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={openNewPlace}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add Place
          </button>

        </div>
      </div>

      {/* Search */}

      <div className="relative mb-5">

        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

        <input
          value={search}
          aria-label="Search saved places"
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search saved places..."
          className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
        />

      </div>

      {/* Folder List */}

      <div className="mb-6 space-y-2">

        {/* All Places */}

        <button
          type="button"
          onClick={() => setSelectedFolder("all")}
          className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm ${
            selectedFolder === "all"
              ? "bg-blue-50 font-medium text-blue-600"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Layers className="h-5 w-5" />

          <span className="flex-1">
            All Places
          </span>

          <span>{places.length}</span>

        </button>

        {/* Uncategorized */}

        <button
          type="button"
          onClick={() =>
            setSelectedFolder("uncategorized")
          }
          className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm ${
            selectedFolder === "uncategorized"
              ? "bg-blue-50 font-medium text-blue-600"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <FolderOpen className="h-5 w-5" />

          <span className="flex-1">
            Uncategorized
          </span>

          <span>{uncategorizedCount}</span>

        </button>

        {/* Custom Folders */}

        {folders.map((folder) => {
          const count = places.filter(
            (place) =>
              place.folderId === folder.id
          ).length;

          return (
            <div
              key={folder.id}
              className={`flex items-center rounded-xl ${
                selectedFolder === folder.id
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setSelectedFolder(folder.id)
                }
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-3 text-left text-sm"
              >

                <Folder className="h-5 w-5 shrink-0 text-amber-500" />

                <span className="flex-1 truncate font-medium">
                  {folder.name}
                </span>

                <span>{count}</span>

              </button>

              {/* Rename Folder */}

              <button
                type="button"
                onClick={() =>
                  openEditFolder(folder)
                }
                aria-label={`Rename ${folder.name}`}
                title="Rename folder"
                className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-white hover:text-blue-600"
              >
                <Pencil className="h-4 w-4" />
              </button>

              {/* Delete Folder */}

              <button
                type="button"
                onClick={() =>
                  handleFolderDelete(folder)
                }
                aria-label={`Delete ${folder.name}`}
                title="Delete folder"
                className="mr-1 cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>

            </div>
          );
        })}

      </div>

      {/* Place List */}

      <div className="border-t border-slate-100 pt-5">

        <div className="mb-4 flex items-center justify-between">

          <h3 className="text-sm font-semibold">
            {selectedFolder === "all"
              ? "All Places"
              : selectedFolder === "uncategorized"
              ? "Uncategorized"
              : getFolderName(selectedFolder)}
          </h3>

          <span className="text-xs text-slate-400">
            {filteredPlaces.length} places
          </span>

        </div>

        {filteredPlaces.length === 0 ? (

          /* Empty State */

          <div className="rounded-2xl border-2 border-dashed border-slate-200 px-4 py-10 text-center">

            <FolderOpen className="mx-auto mb-3 h-10 w-10 text-slate-300" />

            <p className="font-medium">
              {search.trim()
                ? "No matching places"
                : "No saved places"}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              {search.trim()
                ? "Try a different search."
                : "Add a place to start planning."}
            </p>

          </div>

        ) : (

          /* Saved Places List */

          <div className="max-h-[450px] space-y-3 overflow-y-auto pr-1">

            {filteredPlaces.map((place) => {
              const Icon =
                categoryIcons[place.category] ??
                MapPin;

              const categoryLabel =
                PLACE_CATEGORIES.find(
                  (category) =>
                    category.value === place.category
                )?.label ?? "Other";

              return (

                /* Draggable Place Wrapper */

                <DraggablePlace
                  key={place.id}
                  place={place}
                >

                  <article className="rounded-2xl border border-slate-200 p-4 transition hover:border-blue-200">

                    {/* Place Information */}

                    <div className="flex items-start gap-3">

                      <div className="shrink-0 rounded-xl bg-blue-50 p-3">

                        <Icon className="h-5 w-5 text-blue-600" />

                      </div>

                      <div className="min-w-0 flex-1">

                        <h4 className="break-words text-sm font-semibold">
                          {place.name}
                        </h4>

                        {place.address && (
                          <p className="mt-1 break-words text-xs text-slate-500">
                            {place.address}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">

                          <span>
                            {categoryLabel}
                          </span>

                          <span className="flex items-center gap-1">

                            <Clock3 className="h-3 w-3" />

                            {place.estimatedStayMinutes} min

                          </span>

                        </div>

                      </div>

                      {/* Edit Place */}

                      <button
                        type="button"
                        onClick={() =>
                          openEditPlace(place)
                        }
                        aria-label={`Edit ${place.name}`}
                        className="cursor-pointer p-1 text-slate-400 hover:text-blue-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      {/* Delete Place */}

                      <button
                        type="button"
                        onClick={() =>
                          handlePlaceDelete(place)
                        }
                        aria-label={`Delete ${place.name}`}
                        className="cursor-pointer p-1 text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                    </div>

                    {/* Notes */}

                    {place.notes && (
                      <p className="mt-3 whitespace-pre-wrap break-words text-xs leading-5 text-slate-500">
                        {place.notes}
                      </p>
                    )}

                    {/* Folder Selection */}

                    <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">

                      <Folder className="h-4 w-4 shrink-0 text-slate-400" />

                      <select
                        aria-label={`Folder for ${place.name}`}
                        value={place.folderId ?? ""}
                        onChange={(e) =>
                          movePlace(
                            place.id,
                            e.target.value || null
                          )
                        }
                        className="min-w-0 flex-1 cursor-pointer rounded-lg bg-slate-50 px-2 py-2 text-xs text-slate-600 outline-none"
                      >

                        <option value="">
                          Uncategorized
                        </option>

                        {folders.map((folder) => (
                          <option
                            key={folder.id}
                            value={folder.id}
                          >
                            {folder.name}
                          </option>
                        ))}

                      </select>

                    </div>

                    {/* Assign Place to Day */}

                    <div className="mt-3 border-t border-slate-100 pt-3">

                      <AssignDaySelect
                        tripId={tripId}
                        placeId={place.id}
                        days={days}
                      />

                    </div>

                  </article>

                </DraggablePlace>
              );
            })}

          </div>

        )}
      </div>

      {/* Folder Modal */}

      {showFolderModal && (
        <FolderModal
          folder={editingFolder}
          existingFolders={folders}
          onClose={() =>
            setShowFolderModal(false)
          }
          onSave={handleFolderSave}
        />
      )}

      {/* Place Modal */}

      {showPlaceModal && (
        <PlaceModal
          tripId={tripId}
          folders={folders}
          place={editingPlace}
          defaultFolderId={defaultFolderId}
          onClose={() =>
            setShowPlaceModal(false)
          }
          onSave={handlePlaceSave}
        />
      )}

    </section>
  );
}

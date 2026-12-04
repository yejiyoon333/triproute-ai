
import { useState } from "react";
import type { FormEvent } from "react";

import {
  MapPin,
  X,
  CheckCircle2,
} from "lucide-react";

import type {
  SavedPlace,
  PlaceFolder,
  PlaceCategory,
  CreatePlaceInput,
} from "../../types/place";

import type {
  GeocodingResult,
} from "../../types/geocoding";

import {
  PLACE_CATEGORIES,
} from "../../types/place";

import { useTripStore } from "../../store/tripStore";

import PlaceSearch from "./PlaceSearch";

interface PlaceModalProps {
  tripId: string;
  folders: PlaceFolder[];
  defaultFolderId?: string | null;
  place?: SavedPlace;
  onClose: () => void;
  onSave: (input: CreatePlaceInput) => void;
}

export default function PlaceModal({
  tripId,
  folders,
  defaultFolderId,
  place,
  onClose,
  onSave,
}: PlaceModalProps) {
  const destination = useTripStore(
    (state) =>
      state.trips.find(
        (trip) => trip.id === tripId
      )?.destination ?? ""
  );

  const [name, setName] =
    useState(place?.name ?? "");

  const [address, setAddress] =
    useState(place?.address ?? "");

  const [folderId, setFolderId] = useState(
    place
      ? place.folderId ?? ""
      : defaultFolderId ?? ""
  );

  const [category, setCategory] =
    useState<PlaceCategory>(
      place?.category ?? "attraction"
    );

  const [notes, setNotes] =
    useState(place?.notes ?? "");

  const [mapsUrl, setMapsUrl] =
    useState(place?.googleMapsUrl ?? "");

  const [stayMinutes, setStayMinutes] =
    useState(
      String(place?.estimatedStayMinutes ?? 60)
    );

  const [latitude, setLatitude] =
    useState(
      place?.latitude?.toString() ?? ""
    );

  const [longitude, setLongitude] =
    useState(
      place?.longitude?.toString() ?? ""
    );

  const [selectedSearchResult, setSelectedSearchResult] =
    useState<GeocodingResult | null>(null);

  // Input validation

  const minutes = Number(stayMinutes);

  const lat = Number(latitude);
  const lng = Number(longitude);

  const coordinatesEmpty =
    latitude.trim() === "" &&
    longitude.trim() === "";

  const coordinatesValid =
    latitude.trim() !== "" &&
    longitude.trim() !== "" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  const isValid =
    name.trim().length > 0 &&
    stayMinutes.trim() !== "" &&
    Number.isInteger(minutes) &&
    minutes >= 0 &&
    minutes <= 1440 &&
    (coordinatesEmpty || coordinatesValid);

  const inputClass =
    "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  // Populate fields from search results

  const handleSearchSelect = (
    result: GeocodingResult
  ) => {
    setName(result.name);
    setAddress(result.address);
    setCategory(result.category);

    setLatitude(
      String(result.latitude)
    );

    setLongitude(
      String(result.longitude)
    );

    setSelectedSearchResult(result);

    setMapsUrl(
      `https://www.google.com/maps/search/?api=1&query=${result.latitude},${result.longitude}`
    );
  };

  // Reset coordinates when location changes

  const handleLocationChange = (
    value: string,
    field: "name" | "address"
  ) => {
    if (field === "name") {
      setName(value);
    } else {
      setAddress(value);
    }

    setSelectedSearchResult(null);
    setLatitude("");
    setLongitude("");
    setMapsUrl("");
  };

  // Save place

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!isValid) return;

    const nextLatitude =
      coordinatesEmpty ? undefined : lat;

    const nextLongitude =
      coordinatesEmpty ? undefined : lng;

    const locationChanged =
      place &&
      (
        place.name !== name.trim() ||
        place.address !== address.trim() ||
        place.latitude !== nextLatitude ||
        place.longitude !== nextLongitude ||
        (place.googleMapsUrl ?? "") !==
          mapsUrl.trim()
      );

    onSave({
      tripId,

      folderId: folderId || null,

      name: name.trim(),
      address: address.trim(),
      category,

      notes: notes.trim(),

      estimatedStayMinutes: minutes,

      latitude: nextLatitude,
      longitude: nextLongitude,

      googleMapsUrl:
        mapsUrl.trim() || undefined,

      googlePlaceId: locationChanged
        ? undefined
        : place?.googlePlaceId,

      source: place?.source ?? "manual",
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="place-modal-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl"
        onClick={(event) =>
          event.stopPropagation()
        }
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            onClose();
          }
        }}
      >

        {/* Header */}

        <div className="mb-6 flex items-start justify-between">

          <div>

            <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3">

              <MapPin className="h-6 w-6 text-blue-600" />

            </div>

            <h2
              id="place-modal-title"
              className="text-2xl font-bold"
            >
              {place
                ? "Edit Place"
                : "Add a Place"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Search or manually add a destination.
            </p>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >

            <X className="h-5 w-5" />

          </button>

        </div>

        {/* Place Search */}

        <div className="mb-6">

          <PlaceSearch
            destination={destination}
            onSelect={handleSearchSelect}
          />

        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Place Name */}

          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Place Name *
            </span>

            <input
              required
              value={name}
              onChange={(event) =>
                handleLocationChange(
                  event.target.value,
                  "name"
                )
              }
              placeholder="Place name"
              className={inputClass}
            />

          </label>

          {/* Address */}

          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Address
            </span>

            <input
              value={address}
              onChange={(event) =>
                handleLocationChange(
                  event.target.value,
                  "address"
                )
              }
              placeholder="Street address or location"
              className={inputClass}
            />

          </label>

          {/* Category and Folder */}

          <div className="grid gap-4 sm:grid-cols-2">

            <label>

              <span className="mb-2 block text-sm font-semibold">
                Category
              </span>

              <select
                value={category}
                onChange={(event) =>
                  setCategory(
                    event.target.value as PlaceCategory
                  )
                }
                className={inputClass}
              >

                {PLACE_CATEGORIES.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}

              </select>

            </label>

            <label>

              <span className="mb-2 block text-sm font-semibold">
                Folder
              </span>

              <select
                value={folderId}
                onChange={(event) =>
                  setFolderId(event.target.value)
                }
                className={inputClass}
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

            </label>

          </div>

          {/* Google Maps URL */}

          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Google Maps URL
            </span>

            <input
              type="url"
              value={mapsUrl}
              onChange={(event) =>
                setMapsUrl(event.target.value)
              }
              placeholder="https://maps.google.com/..."
              className={inputClass}
            />

          </label>

          {/* Location Coordinates */}

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">

            <div className="flex items-center justify-between gap-2">

              <div className="flex items-center gap-2">

                <MapPin className="h-4 w-4 text-blue-600" />

                <h3 className="text-sm font-semibold">
                  Location Coordinates
                </h3>

              </div>

              {coordinatesValid && (

                <CheckCircle2 className="h-5 w-5 text-green-600" />

              )}

            </div>

            <div className="grid grid-cols-2 gap-3">

              <label>

                <span className="mb-2 block text-xs font-medium">
                  Latitude
                </span>

                <input
                  type="number"
                  step="any"
                  min={-90}
                  max={90}
                  value={latitude}
                  onChange={(event) => {
                    setLatitude(
                      event.target.value
                    );
                    setSelectedSearchResult(null);
                    setMapsUrl("");
                  }}
                  placeholder="Latitude"
                  className={`${inputClass} bg-white`}
                />

              </label>

              <label>

                <span className="mb-2 block text-xs font-medium">
                  Longitude
                </span>

                <input
                  type="number"
                  step="any"
                  min={-180}
                  max={180}
                  value={longitude}
                  onChange={(event) => {
                    setLongitude(
                      event.target.value
                    );
                    setSelectedSearchResult(null);
                    setMapsUrl("");
                  }}
                  placeholder="Longitude"
                  className={`${inputClass} bg-white`}
                />

              </label>

            </div>

            {selectedSearchResult && coordinatesValid && (

              <div className="flex items-center gap-2 text-xs text-green-600">

                <CheckCircle2 className="h-4 w-4" />

                Coordinates obtained from search.

              </div>

            )}

            {!coordinatesEmpty &&
              !coordinatesValid && (

                <p className="text-xs text-red-500">
                  Enter valid latitude and longitude values.
                </p>

              )}

            {coordinatesEmpty && (

              <p className="text-xs leading-5 text-slate-500">
                Search for a place to automatically
                populate its coordinates.
              </p>

            )}

          </section>

          {/* Estimated Stay */}

          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Estimated Stay (minutes)
            </span>

            <input
              type="number"
              required
              min={0}
              max={1440}
              step={1}
              value={stayMinutes}
              onChange={(event) =>
                setStayMinutes(event.target.value)
              }
              className={inputClass}
            />

          </label>

          {/* Notes */}

          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Notes
            </span>

            <textarea
              rows={3}
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              placeholder="Things to do, reservations, reminders..."
              className={`${inputClass} resize-none`}
            />

          </label>

          {/* Action Buttons */}

          <div className="flex gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              className="flex-1 cursor-pointer rounded-xl border border-slate-200 py-3 font-medium hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!isValid}
              className="flex-1 cursor-pointer rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {place
                ? "Save Changes"
                : "Add Place"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

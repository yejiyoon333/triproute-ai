
import { useState } from "react";
import type { FormEvent } from "react";
import { MapPin, X } from "lucide-react";

import type {
  SavedPlace,
  PlaceFolder,
  PlaceCategory,
  CreatePlaceInput,
} from "../../types/place";

import {
  PLACE_CATEGORIES,
} from "../../types/place";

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
  const [name, setName] = useState(
    place?.name ?? ""
  );

  const [address, setAddress] = useState(
    place?.address ?? ""
  );

  const [folderId, setFolderId] = useState(
    place
      ? place.folderId ?? ""
      : defaultFolderId ?? ""
  );

  const [category, setCategory] =
    useState<PlaceCategory>(
      place?.category ?? "attraction"
    );

  const [notes, setNotes] = useState(
    place?.notes ?? ""
  );

  const [mapsUrl, setMapsUrl] = useState(
    place?.googleMapsUrl ?? ""
  );

  const [stayMinutes, setStayMinutes] = useState(
    String(place?.estimatedStayMinutes ?? 60)
  );

  const minutes = Number(stayMinutes);

  const isValid =
    name.trim().length > 0 &&
    stayMinutes.trim() !== "" &&
    Number.isInteger(minutes) &&
    minutes >= 0 &&
    minutes <= 1440;

  const inputClass =
    "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!isValid) return;

    const locationChanged =
      place &&
      (
        place.name !== name.trim() ||
        place.address !== address.trim() ||
        (place.googleMapsUrl ?? "") !== mapsUrl.trim()
      );

    onSave({
      tripId,
      folderId: folderId || null,
      name: name.trim(),
      address: address.trim(),
      category,
      notes: notes.trim(),
      estimatedStayMinutes: minutes,
      googleMapsUrl: mapsUrl.trim() || undefined,

      latitude: locationChanged
        ? undefined
        : place?.latitude,

      longitude: locationChanged
        ? undefined
        : place?.longitude,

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
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
        <div className="mb-6 flex items-start justify-between">

          <div>
            <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3">
              <MapPin className="h-6 w-6 text-blue-600" />
            </div>

            <h2
              id="place-modal-title"
              className="text-2xl font-bold"
            >
              {place ? "Edit Place" : "Add a Place"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Save a destination for your upcoming trip.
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

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Place Name *
            </span>

            <input
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tokyo Tower"
              className={inputClass}
            />

          </label>

          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Address
            </span>

            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address or location"
              className={inputClass}
            />

          </label>

          <div className="grid gap-4 sm:grid-cols-2">

            <label>
              <span className="mb-2 block text-sm font-semibold">
                Category
              </span>

              <select
                value={category}
                onChange={(e) =>
                  setCategory(
                    e.target.value as PlaceCategory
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
                onChange={(e) =>
                  setFolderId(e.target.value)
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

          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Google Maps URL
            </span>

            <input
              type="url"
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              placeholder="https://maps.google.com/..."
              className={inputClass}
            />

          </label>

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
              onChange={(e) =>
                setStayMinutes(e.target.value)
              }
              className={inputClass}
            />

          </label>

          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Notes
            </span>

            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Things to do, reservations, reminders..."
              className={`${inputClass} resize-none`}
            />

          </label>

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
              {place ? "Save Changes" : "Add Place"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}

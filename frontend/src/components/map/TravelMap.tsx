import { useMemo, useState } from "react";
import WalkingRouteLayer from "./WalkingRouteLayer";

import {
  MapContainer,
  TileLayer,
  Polyline,
} from "react-leaflet";

import {
  Map as MapIcon,
  MapPin,
  Layers,
  CalendarDays,
  LocateFixed,
  AlertCircle,
  Route,
} from "lucide-react";

import { usePlaceStore } from "../../store/placeStore";
import { useItineraryStore } from "../../store/itineraryStore";

import {
  hasCoordinates,
} from "../../types/map";

import type {
  MapPlace,
  MapViewMode,
} from "../../types/map";

import PlaceMarker from "./PlaceMarker";
import MapController from "./MapController";

interface TravelMapProps {
  tripId: string;
  destination: string;
  selectedDay: number;
}

export default function TravelMap({
  tripId,
  destination,
  selectedDay,
}: TravelMapProps) {
  const [viewMode, setViewMode] =
    useState<MapViewMode>("day");

  const [showConnections, setShowConnections] =
    useState(false);

  const [resetKey, setResetKey] = useState(0);

  // Zustand Stores

  const allPlaces = usePlaceStore(
    (state) => state.places
  );

  const allItems = useItineraryStore(
    (state) => state.items
  );

  // Get saved places for this trip

  const tripPlaces = useMemo(
    () =>
      allPlaces.filter(
        (place) => place.tripId === tripId
      ),

    [allPlaces, tripId]
  );

  // Get itinerary items for the selected day

  const dayItems = useMemo(
    () =>
      allItems.filter(
        (item) =>
          item.tripId === tripId &&
          item.dayNumber === selectedDay
      ),

    [allItems, tripId, selectedDay]
  );

  // Filter visible places

  const visiblePlaces = useMemo(() => {
    const dayPlaceIds = new Set(
      dayItems.map((item) => item.placeId)
    );

    if (viewMode === "all") {
      return tripPlaces;
    }

    return tripPlaces.filter(
      (place) => dayPlaceIds.has(place.id)
    );

  }, [tripPlaces, dayItems, viewMode]);

  // Convert saved places into map markers

  const mapPlaces = useMemo<MapPlace[]>(() => {
    const orderMap = new Map(
      dayItems.map((item, index) => [
        item.placeId,
        index + 1,
      ])
    );

    return visiblePlaces
      .filter(hasCoordinates)
      .map((place) => ({
        ...place,
        order: orderMap.get(place.id),
      }));

  }, [visiblePlaces, dayItems]);

  // Get itinerary coordinates in visit order

  const connectionPositions = useMemo(() => {
    const placeMap = new Map(
      tripPlaces.map((place) => [
        place.id,
        place,
      ])
    );

    const orderedPlaces = dayItems.map(
      (item) => placeMap.get(item.placeId)
    );

    const segments: [number, number][][] = [];

    for (
      let index = 0;
      index < orderedPlaces.length - 1;
      index++
    ) {
      const from = orderedPlaces[index];
      const to = orderedPlaces[index + 1];

      if (
        from &&
        to &&
        hasCoordinates(from) &&
        hasCoordinates(to)
      ) {
        segments.push([
          [from.latitude, from.longitude],
          [to.latitude, to.longitude],
        ]);
      }
    }

    return segments;

  }, [tripPlaces, dayItems]);

  const missingCoordinates =
    visiblePlaces.length - mapPlaces.length;

  return (
    <section className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white xl:sticky xl:top-28">

      {/* Map Header */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-blue-50 p-2.5">
            <MapIcon className="h-5 w-5 text-blue-600" />
          </div>

          <div>

            <h2 className="font-semibold">
              Travel Map
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {destination} · {mapPlaces.length} places
            </p>

          </div>

        </div>

        <div className="flex items-center gap-2">

          <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600">
            Day {selectedDay}
          </span>

          <button
            type="button"
            onClick={() =>
              setResetKey((key) => key + 1)
            }
            title="Fit all markers"
            aria-label="Fit all markers"
            className="cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
          >
            <LocateFixed className="h-4 w-4" />
          </button>

        </div>

      </div>

      {/* Map Filters */}

      <div className="flex gap-2 border-b border-slate-200 p-3">

        <button
          type="button"
          aria-pressed={viewMode === "day"}
          onClick={() => setViewMode("day")}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
            viewMode === "day"
              ? "bg-blue-50 text-blue-600"
              : "text-slate-500 hover:bg-slate-50"
          }`}
        >

          <CalendarDays className="h-4 w-4" />

          Selected Day

        </button>

        <button
          type="button"
          aria-pressed={viewMode === "all"}
          onClick={() => setViewMode("all")}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
            viewMode === "all"
              ? "bg-blue-50 text-blue-600"
              : "text-slate-500 hover:bg-slate-50"
          }`}
        >

          <Layers className="h-4 w-4" />

          All Places

        </button>

      </div>

      {/* Connection Toggle */}

      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">

        <div className="flex items-center gap-2">

          <Route className="h-4 w-4 text-slate-500" />

          <div>
            <p className="text-xs font-medium text-slate-700">
              Show Visit Connections
            </p>

            <p className="mt-0.5 text-[10px] text-slate-400">
              Straight lines, not travel routes
            </p>
          </div>

        </div>

        <button
          type="button"
          role="switch"
          aria-checked={showConnections}
          aria-label="Show visit connections"
          onClick={() =>
            setShowConnections((value) => !value)
          }
          className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
            showConnections
              ? "bg-blue-600"
              : "bg-slate-300"
          }`}
        >

          <span
            className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              showConnections
                ? "translate-x-5"
                : "translate-x-0"
            }`}
          />

        </button>

      </div>

      {/* OpenStreetMap */}

      <div className="travel-map-container">

        <MapContainer
          center={[20, 0]}
          zoom={2}
          minZoom={2}
          maxZoom={19}
          scrollWheelZoom={false}
          style={{
            height: "100%",
            width: "100%",
          }}
        >

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />

          <MapController
            places={mapPlaces}
            resetKey={resetKey}
          />
          <WalkingRouteLayer
  tripId={tripId}
  dayNumber={selectedDay}
/>

          {showConnections &&
            connectionPositions.length > 0 && (
              <Polyline
                positions={connectionPositions}
                pathOptions={{
                  color: "#2563eb",
                  weight: 3,
                  opacity: 0.8,
                  dashArray: "8 8",
                }}
              />
            )}

          {mapPlaces.map((place) => (
            <PlaceMarker
              key={place.id}
              place={place}
            />
          ))}

        </MapContainer>

      </div>

      {/* Missing Coordinates */}

      {missingCoordinates > 0 && (
        <div className="flex items-start gap-2 border-t border-amber-100 bg-amber-50 p-4 text-xs text-amber-700">

          <AlertCircle className="h-4 w-4 shrink-0" />

          <p>
            {missingCoordinates} place(s) cannot be
            displayed because location coordinates
            are missing.
          </p>

        </div>
      )}

      {/* Map Legend */}

      <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 p-4 text-xs text-slate-500">

        <div className="flex items-center gap-1.5">

          <MapPin className="h-4 w-4 text-blue-600" />

          Selected day

        </div>

        <div className="flex items-center gap-1.5">

          <MapPin className="h-4 w-4 text-slate-500" />

          Other saved places

        </div>

        <div className="ml-auto flex items-center gap-1.5">

          <span className="h-2 w-2 rounded-full bg-emerald-500" />

          OpenStreetMap

        </div>

      </div>

    </section>
  );
}


import { useState, useRef } from "react";
import axios from "axios";

import {
  Footprints,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useRouteStore } from "../../store/routeStore";

import {
  calculateWalkingRoute,
} from "../../services/routeService";

import {
  createRouteSignature,
} from "../../types/route";

import type {
  RouteLocation,
} from "../../types/route";

import type {
  SavedPlace,
} from "../../types/place";

import {
  hasCoordinates,
} from "../../types/map";

interface WalkingRouteButtonProps {
  tripId: string;
  dayNumber: number;
  places: SavedPlace[];
}

export default function WalkingRouteButton({
  tripId,
  dayNumber,
  places,
}: WalkingRouteButtonProps) {
  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const requestInProgress = useRef(false);

  const saveRoute = useRouteStore(
    (state) => state.saveRoute
  );

  const missingCoordinates = places.filter(
    (place) => !hasCoordinates(place)
  ).length;

  const canCalculate =
    places.length >= 2 &&
    places.length <= 8 &&
    missingCoordinates === 0;

  const handleCalculate = async () => {
    if (
      !canCalculate ||
      requestInProgress.current
    ) {
      return;
    }

    requestInProgress.current = true;

    setIsLoading(true);
    setError(null);

    const locations: RouteLocation[] =
      places
        .filter(hasCoordinates)
        .map((place) => ({
          id: place.id,
          latitude: place.latitude,
          longitude: place.longitude,
        }));

    const signature =
      createRouteSignature(locations);

    try {
      const data =
        await calculateWalkingRoute(
          locations
        );

      saveRoute({
        tripId,
        dayNumber,
        signature,
        data,
        calculatedAt: new Date().toISOString(),
      });

    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const detail =
          error.response?.data?.detail;

        setError(
          typeof detail === "string"
            ? detail
            : "Unable to calculate walking routes."
        );

      } else {
        setError(
          "An unexpected error occurred."
        );
      }

    } finally {
      requestInProgress.current = false;
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">

      <button
        type="button"
        disabled={
          isLoading || !canCalculate
        }
        onClick={() =>
          void handleCalculate()
        }
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >

        {isLoading ? (
          <LoaderCircle className="h-5 w-5 animate-spin" />
        ) : (
          <Footprints className="h-5 w-5" />
        )}

        {isLoading
          ? "Calculating..."
          : "Calculate Walking Routes"}

      </button>

      {places.length < 2 && (
        <p className="text-center text-xs text-slate-500">
          Add at least 2 places to calculate routes.
        </p>
      )}

      {places.length > 8 && (
        <p className="text-center text-xs text-slate-500">
          Walking route demo supports up to 8 places.
        </p>
      )}

      {missingCoordinates > 0 && (
        <p className="text-center text-xs text-amber-600">
          {missingCoordinates} place(s) have missing coordinates.
        </p>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-600">

          <AlertCircle className="h-4 w-4 shrink-0" />

          {error}

        </div>
      )}

    </div>
  );
}

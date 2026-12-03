
import { useState } from "react";

import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  Map,
  Route,
} from "lucide-react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import { useTripStore } from "../store/tripStore";
import { usePlaceStore } from "../store/placeStore";
import { useItineraryStore } from "../store/itineraryStore";

import {
  generateTripDays,
  formatTripDate,
} from "../utils/date";

import {
  DEFAULT_TRANSPORT_PREFERENCES,
} from "../types/trip";

import DaySelector from "../components/planner/DaySelector";
import TripSummary from "../components/planner/TripSummary";
import TransportSettings from "../components/planner/TransportSettings";
import SavedPlaces from "../components/planner/SavedPlaces";
import DailyItinerary from "../components/planner/DailyItinerary";
import PlannerDndProvider from "../components/planner/PlannerDndProvider";

export default function TripDetail() {
  const { tripId } = useParams();

  const navigate = useNavigate();

  const [selectedDay, setSelectedDay] =
    useState(1);

  // Zustand Stores

  const trip = useTripStore((state) =>
    state.trips.find(
      (item) => item.id === tripId
    )
  );

  const allPlaces = usePlaceStore(
    (state) => state.places
  );

  const allItineraryItems = useItineraryStore(
    (state) => state.items
  );

  const updateTransportPreferences =
    useTripStore(
      (state) => state.updateTransportPreferences
    );

  // Filter places by trip

  const tripPlaces = allPlaces.filter(
    (place) => place.tripId === tripId
  );

  const savedPlacesCount = tripPlaces.length;

  const savedPlaceIds = new Set(
    tripPlaces.map((place) => place.id)
  );

  const plannedPlacesCount = new Set(
    allItineraryItems
      .filter(
        (item) =>
          item.tripId === tripId &&
          savedPlaceIds.has(item.placeId)
      )
      .map((item) => item.placeId)
  ).size;

  // Trip not found

  if (!trip) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-6">

        <Map className="mb-5 h-16 w-16 text-slate-300" />

        <h1 className="text-2xl font-bold">
          Trip not found
        </h1>

        <p className="mt-2 text-slate-500">
          This trip does not exist.
        </p>

        <button
          type="button"
          onClick={() => navigate("/")}
          className="mt-6 cursor-pointer rounded-xl bg-blue-600 px-6 py-3 text-white"
        >
          Back to My Trips
        </button>

      </main>
    );
  }

  // Generate daily itinerary

  const days = generateTripDays(
    trip.startDate,
    trip.endDate
  );

  const currentDay = days.find(
    (day) => day.dayNumber === selectedDay
  );

  // Transportation preferences

  const preferences =
    trip.transportPreferences ??
    DEFAULT_TRANSPORT_PREFERENCES;

  return (
    <PlannerDndProvider
      tripId={trip.id}
      days={days}
      onSelectDay={setSelectedDay}
    >

      <main className="mx-auto max-w-[1600px] space-y-8 px-6 py-8">

        {/* Back Button */}

        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
        >

          <ArrowLeft className="h-4 w-4" />

          Back to My Trips

        </button>

        {/* Trip Header */}

        <section className="flex flex-wrap items-center justify-between gap-5">

          <div>

            <h1 className="text-4xl font-bold tracking-tight">
              {trip.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-slate-500">

              <div className="flex items-center gap-2">

                <MapPin className="h-4 w-4" />

                {trip.destination}

              </div>

              <div className="flex items-center gap-2">

                <CalendarDays className="h-4 w-4" />

                {formatTripDate(trip.startDate)}
                {" – "}
                {formatTripDate(trip.endDate)}

              </div>

            </div>

          </div>

          {/* Route Optimization Button */}

          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 px-5 py-3 text-sm font-semibold text-slate-400"
          >

            <Route className="h-5 w-5" />

            Optimize Route

          </button>

        </section>

        {/* Trip Summary */}

        <TripSummary
          totalDays={days.length}
          savedPlacesCount={savedPlacesCount}
          plannedPlacesCount={plannedPlacesCount}
        />

        {/* Day Navigation */}

        <section>

          <h2 className="mb-4 text-xl font-bold">
            Your Itinerary
          </h2>

          <DaySelector
            tripId={trip.id}
            days={days}
            selectedDay={selectedDay}
            onSelect={setSelectedDay}
          />

        </section>

        {/* Planner Layout */}

        <section className="grid items-start gap-6 xl:grid-cols-[1fr_1.4fr]">

          {/* Left Column */}

          <div className="min-w-0 space-y-6">

            {/* Saved Places */}

            <SavedPlaces
              tripId={trip.id}
              days={days}
            />

            {/* Daily Itinerary */}

            {currentDay && (
              <DailyItinerary
                tripId={trip.id}
                day={currentDay}
              />
            )}

          </div>

          {/* Right Column - Google Maps */}

          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white xl:sticky xl:top-28">

            {/* Map Header */}

            <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-5">

              <div className="flex items-center gap-3">

                <Map className="h-5 w-5 text-blue-600" />

                <h2 className="font-semibold">
                  Travel Map
                </h2>

              </div>

              <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600">

                Day {selectedDay}

              </span>

            </div>

            {/* Google Maps Placeholder */}

            <div className="flex min-h-[500px] flex-col items-center justify-center bg-slate-100 p-6 text-center">

              <Map className="mb-5 h-16 w-16 text-slate-300" />

              <h3 className="text-xl font-semibold text-slate-600">
                Google Maps
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Map integration coming soon.
              </p>

            </div>

          </div>

        </section>

        {/* Transportation Preferences */}

        <TransportSettings
          preferences={preferences}
          onChange={(newPreferences) =>
            updateTransportPreferences(
              trip.id,
              newPreferences
            )
          }
        />

      </main>

    </PlannerDndProvider>
  );
}

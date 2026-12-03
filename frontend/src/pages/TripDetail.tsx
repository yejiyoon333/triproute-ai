
import { useState } from "react";

import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  FolderOpen,
  CalendarPlus,
  Map,
  Route,
  FolderPlus,
} from "lucide-react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import { useTripStore } from "../store/tripStore";

import {
  generateTripDays,
  formatTripDate,
  formatDayOfWeek,
} from "../utils/date";

import {
  DEFAULT_TRANSPORT_PREFERENCES,
} from "../types/trip";

import DaySelector from "../components/planner/DaySelector";
import TripSummary from "../components/planner/TripSummary";
import TransportSettings from "../components/planner/TransportSettings";

export default function TripDetail() {
  const { tripId } = useParams();

  const navigate = useNavigate();

  const [selectedDay, setSelectedDay] = useState(1);

  const trip = useTripStore((state) =>
    state.trips.find(
      (item) => item.id === tripId
    )
  );

  const updateTransportPreferences =
    useTripStore(
      (state) => state.updateTransportPreferences
    );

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

  const days = generateTripDays(
    trip.startDate,
    trip.endDate
  );

  const currentDay = days.find(
    (day) => day.dayNumber === selectedDay
  );

  const preferences =
    trip.transportPreferences ??
    DEFAULT_TRANSPORT_PREFERENCES;

  return (
    <main className="mx-auto max-w-[1600px] space-y-8 px-6 py-8">

      {/* Back button */}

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

        <button
          type="button"
          disabled
          className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 px-5 py-3 text-sm font-semibold text-slate-400"
        >

          <Route className="h-5 w-5" />

          Optimize Route

        </button>

      </section>

      {/* Trip Overview */}

      <TripSummary totalDays={days.length} />

      {/* Day Navigation */}

      <section>

        <h2 className="mb-4 text-xl font-bold">
          Your Itinerary
        </h2>

        <DaySelector
          days={days}
          selectedDay={selectedDay}
          onSelect={setSelectedDay}
        />

      </section>

      {/* Main Planner */}

      <section className="grid items-start gap-6 xl:grid-cols-[1fr_1.4fr]">

        <div className="space-y-6">

          {/* Saved Places */}

          <div className="rounded-3xl border border-slate-200 bg-white p-6">

            <div className="flex items-center justify-between">

              <h2 className="text-lg font-semibold">
                Saved Places
              </h2>

              <button
                type="button"
                disabled
                aria-label="Create folder"
                className="cursor-not-allowed rounded-xl bg-slate-100 p-2.5 text-slate-400"
              >

                <FolderPlus className="h-5 w-5" />

              </button>

            </div>

            <div className="mt-5 flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 px-4 py-12 text-center">

              <FolderOpen className="mb-4 h-12 w-12 text-slate-300" />

              <h3 className="font-semibold">
                No saved places
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Save your favorite places here.
              </p>

            </div>

          </div>

          {/* Daily Itinerary */}

          <div className="rounded-3xl border border-slate-200 bg-white p-6">

            <h2 className="text-xl font-semibold">
              Day {selectedDay} Itinerary
            </h2>

            {currentDay && (
              <p className="mt-2 text-sm text-slate-500">

                {formatDayOfWeek(currentDay.date)}
                {", "}
                {formatTripDate(currentDay.date)}

              </p>
            )}

            <div className="mt-5 flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 px-4 py-14 text-center">

              <CalendarPlus className="mb-4 h-12 w-12 text-slate-300" />

              <h3 className="font-semibold">
                No places planned
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Add saved places to Day {selectedDay}.
              </p>

            </div>

          </div>

        </div>

        {/* Google Maps Area */}

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">

          <div className="flex items-center gap-3 border-b border-slate-200 p-5">

            <Map className="h-5 w-5 text-blue-600" />

            <h2 className="font-semibold">
              Travel Map
            </h2>

          </div>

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

      {/* Transportation Settings */}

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
  );
}

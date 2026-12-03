
import { useState } from "react";
import {
  Plus,
  Luggage,
  Plane,
  MapPin,
} from "lucide-react";

import { useTripStore } from "../store/tripStore";
import TripCard from "../components/TripCard";
import CreateTripModal from "../components/CreateTripModal";

export default function MyTrips() {
  const [showModal, setShowModal] = useState(false);

  const trips = useTripStore((state) => state.trips);
  const addTrip = useTripStore((state) => state.addTrip);
  const deleteTrip = useTripStore(
    (state) => state.deleteTrip
  );

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">

      {/* Hero Section */}
      <section className="relative mb-12 overflow-hidden rounded-[32px] bg-gradient-to-r from-slate-950 via-blue-950 to-blue-700 px-8 py-16 text-white md:px-14">

        <Plane className="pointer-events-none absolute -right-8 -top-8 h-80 w-80 rotate-[-15deg] text-white/5" />

        <div className="relative z-10 max-w-2xl">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium tracking-wide">
            <MapPin className="h-4 w-4" />
            SMART TRAVEL PLANNING
          </div>

          <h1 className="mb-5 text-4xl font-bold tracking-tight md:text-6xl">
            Your next adventure.
          </h1>

          <p className="max-w-xl text-base leading-7 text-blue-100">
            Organize your favorite destinations, build your
            itinerary, and find the most efficient way to travel.
          </p>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-blue-950 transition hover:bg-blue-50"
          >
            <Plus className="h-5 w-5" />
            Plan a new trip
          </button>

        </div>
      </section>

      {/* My Trips Section */}
      <section>

        <div className="mb-7 flex items-center justify-between gap-4">

          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              My Trips
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {trips.length}{" "}
              {trips.length === 1 ? "trip" : "trips"} planned
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-5 w-5" />
            New Trip
          </button>
        </div>

        {trips.length === 0 ? (

          <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-slate-200 bg-white px-6 py-20 text-center">

            <div className="mb-5 rounded-2xl bg-blue-50 p-5">
              <Luggage className="h-10 w-10 text-blue-500" />
            </div>

            <h3 className="text-xl font-semibold">
              No trips yet
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Create your first trip and start planning
              your next adventure.
            </p>

            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="mt-6 cursor-pointer rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create your first trip
            </button>

          </div>

        ) : (

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                onDelete={deleteTrip}
              />
            ))}
          </div>

        )}
      </section>

      {showModal && (
        <CreateTripModal
          onClose={() => setShowModal(false)}
          onCreate={addTrip}
        />
      )}
    </main>
  );
}

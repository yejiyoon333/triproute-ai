
import {
  CalendarDays,
  MapPin,
  Map,
  Trash2,
  ArrowRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import type { Trip } from "../types/trip";

import {
  calculateTripDays,
  formatTripDate,
} from "../utils/date";

interface TripCardProps {
  trip: Trip;
  onDelete: (id: string) => void;
}

export default function TripCard({
  trip,
  onDelete,
}: TripCardProps) {
  const navigate = useNavigate();

  const days = calculateTripDays(
    trip.startDate,
    trip.endDate
  );

  const handleDelete = () => {
    if (window.confirm(`Delete "${trip.name}"?`)) {
      onDelete(trip.id);
    }
  };

  const openTrip = () => {
    navigate(`/trips/${trip.id}`);
  };

  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">

      <div className="relative">

        <button
          type="button"
          onClick={openTrip}
          aria-label={`Open ${trip.name}`}
          className="relative flex h-48 w-full cursor-pointer items-center justify-center overflow-hidden bg-gradient-to-br from-blue-500 via-sky-500 to-cyan-300"
        >
          <Map className="h-24 w-24 -rotate-12 text-white/30 transition group-hover:scale-110" />

          <div className="absolute bottom-4 left-5">
            <span className="rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-blue-700">
              {days} {days === 1 ? "Day" : "Days"}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={handleDelete}
          aria-label={`Delete ${trip.name}`}
          className="absolute right-4 top-4 cursor-pointer rounded-full bg-white/90 p-2.5 text-slate-600 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>

      </div>

      <button
        type="button"
        onClick={openTrip}
        className="block w-full cursor-pointer space-y-4 p-6 text-left"
      >

        <h2 className="truncate text-xl font-bold">
          {trip.name}
        </h2>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <MapPin className="h-4 w-4 shrink-0" />

          <span>{trip.destination}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays className="h-4 w-4 shrink-0" />

          <span>
            {formatTripDate(trip.startDate)}
            {" – "}
            {formatTripDate(trip.endDate)}
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-medium text-blue-600">

          <span>Open itinerary</span>

          <ArrowRight className="h-4 w-4" />

        </div>

      </button>

    </article>
  );
}

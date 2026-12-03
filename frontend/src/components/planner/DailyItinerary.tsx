
import {
  CalendarPlus,
  Clock3,
  Wallet,
  Route,
  ArrowDown,
  Trash2,
  MapPin,
} from "lucide-react";

import { useItineraryStore } from "../../store/itineraryStore";
import { usePlaceStore } from "../../store/placeStore";

import type { TripDay } from "../../types/trip";
import type { SavedPlace } from "../../types/place";

import {
  formatTripDate,
  formatDayOfWeek,
} from "../../utils/date";

import ItineraryPlaceCard from "./ItineraryPlaceCard";

interface DailyItineraryProps {
  tripId: string;
  day: TripDay;
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (hours === 0) {
    return `${remaining} min`;
  }

  if (remaining === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remaining}m`;
}

export default function DailyItinerary({
  tripId,
  day,
}: DailyItineraryProps) {
  const allItems = useItineraryStore(
    (state) => state.items
  );

  const allPlaces = usePlaceStore(
    (state) => state.places
  );

  const moveItem = useItineraryStore(
    (state) => state.moveItem
  );

  const removeItem = useItineraryStore(
    (state) => state.removeItem
  );

  const clearDay = useItineraryStore(
    (state) => state.clearDay
  );

  const placeMap = new Map(
    allPlaces
      .filter((place) => place.tripId === tripId)
      .map((place) => [place.id, place])
  );

  const dayItems = allItems.filter(
    (item) =>
      item.tripId === tripId &&
      item.dayNumber === day.dayNumber &&
      placeMap.has(item.placeId)
  );

  const totalStayMinutes = dayItems.reduce(
    (total, item) => {
      const place = placeMap.get(item.placeId);

      return (
        total +
        (place?.estimatedStayMinutes ?? 0)
      );
    },
    0
  );

  const handleClearDay = () => {
    if (
      window.confirm(
        `Clear all places from Day ${day.dayNumber}?`
      )
    ) {
      clearDay(tripId, day.dayNumber);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6">

      {/* Header */}

      <div className="flex items-start justify-between gap-4">

        <div>
          <h2 className="text-xl font-semibold">
            Day {day.dayNumber} Itinerary
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {formatDayOfWeek(day.date)}
            {", "}
            {formatTripDate(day.date)}
          </p>
        </div>

        {dayItems.length > 0 && (
          <button
            type="button"
            onClick={handleClearDay}
            aria-label="Clear daily itinerary"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 className="h-4 w-4" />
            Clear Day
          </button>
        )}

      </div>

      {/* Daily statistics */}

      <div className="my-6 grid grid-cols-3 gap-2">

        <div className="rounded-xl bg-blue-50 p-3">

          <MapPin className="mb-2 h-4 w-4 text-blue-600" />

          <p className="text-xs text-slate-500">
            Places
          </p>

          <p className="mt-1 text-lg font-bold text-blue-600">
            {dayItems.length}
          </p>

        </div>

        <div className="rounded-xl bg-orange-50 p-3">

          <Clock3 className="mb-2 h-4 w-4 text-orange-600" />

          <p className="text-xs text-slate-500">
            Stay Time
          </p>

          <p className="mt-1 text-lg font-bold text-orange-600">
            {formatDuration(totalStayMinutes)}
          </p>

        </div>

        <div className="rounded-xl bg-emerald-50 p-3">

          <Wallet className="mb-2 h-4 w-4 text-emerald-600" />

          <p className="text-xs text-slate-500">
            Transport
          </p>

          <p className="mt-1 text-lg font-bold text-emerald-600">
            —
          </p>

        </div>

      </div>

      {/* Itinerary list */}

      {dayItems.length === 0 ? (

        <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 px-4 py-12 text-center">

          <CalendarPlus className="mb-4 h-12 w-12 text-slate-300" />

          <h3 className="font-semibold">
            No places planned
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Assign saved places to Day {day.dayNumber}.
          </p>

        </div>

      ) : (

        <div>

          {dayItems.map((item, index) => {
            const place = placeMap.get(
              item.placeId
            ) as SavedPlace;

            return (
              <div key={item.id}>

                <ItineraryPlaceCard
                  place={place}
                  index={index}
                  isFirst={index === 0}
                  isLast={index === dayItems.length - 1}
                  onMoveUp={() =>
                    moveItem(item.id, "up")
                  }
                  onMoveDown={() =>
                    moveItem(item.id, "down")
                  }
                  onRemove={() =>
                    removeItem(item.id)
                  }
                />

                {index < dayItems.length - 1 && (
                  <div className="flex items-center gap-3 px-5 py-4">

                    <div className="flex flex-col items-center">

                      <div className="h-3 border-l-2 border-dashed border-slate-300" />

                      <ArrowDown className="h-4 w-4 text-slate-400" />

                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400">

                      <Route className="h-4 w-4" />

                      Travel route not calculated

                    </div>

                  </div>
                )}

              </div>
            );
          })}

        </div>

      )}

    </section>
  );
}


import {
  CalendarPlus,
  Clock3,
  Wallet,
  Trash2,
  MapPin,
  Footprints,
} from "lucide-react";

import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import {
  useItineraryStore,
} from "../../store/itineraryStore";

import {
  usePlaceStore,
} from "../../store/placeStore";

import {
  useRouteStore,
} from "../../store/routeStore";

import type {
  TripDay,
} from "../../types/trip";

import type {
  SavedPlace,
} from "../../types/place";

import {
  hasCoordinates,
} from "../../types/map";

import {
  createRouteSignature,
  formatDistance,
  formatTravelDuration,
} from "../../types/route";

import {
  formatTripDate,
  formatDayOfWeek,
} from "../../utils/date";

import ItineraryPlaceCard from "./ItineraryPlaceCard";
import SortableItineraryItem from "./SortableItineraryItem";
import DroppableDay from "./DroppableDay";

import RouteSegment from "./RouteSegment";
import WalkingRouteButton from "./WalkingRouteButton";

interface DailyItineraryProps {
  tripId: string;
  day: TripDay;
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

  const clearRoute = useRouteStore(
    (state) => state.clearRoute
  );

  const savedRoute = useRouteStore(
    (state) =>
      state.routes.find(
        (route) =>
          route.tripId === tripId &&
          route.dayNumber === day.dayNumber
      )
  );

  const placeMap = new Map(
    allPlaces
      .filter(
        (place) => place.tripId === tripId
      )
      .map((place) => [
        place.id,
        place,
      ])
  );

  const dayItems = allItems.filter(
    (item) =>
      item.tripId === tripId &&
      item.dayNumber === day.dayNumber &&
      placeMap.has(item.placeId)
  );

  const orderedPlaces = dayItems.map(
    (item) =>
      placeMap.get(item.placeId) as SavedPlace
  );

  const routeLocations = orderedPlaces
    .filter(hasCoordinates)
    .map((place) => ({
      id: place.id,
      latitude: place.latitude,
      longitude: place.longitude,
    }));

  const routeSignature =
    createRouteSignature(routeLocations);

  const validRoute =
    savedRoute &&
    routeLocations.length === orderedPlaces.length &&
    savedRoute.signature === routeSignature
      ? savedRoute.data
      : undefined;

  const totalStayMinutes = orderedPlaces.reduce(
    (total, place) =>
      total + place.estimatedStayMinutes,
    0
  );

  const totalTravelSeconds =
    validRoute?.totalDurationSeconds ?? 0;

  const totalEstimatedSeconds =
    totalStayMinutes * 60 +
    totalTravelSeconds;

  const handleClearDay = () => {
    if (
      window.confirm(
        `Clear all places from Day ${day.dayNumber}?`
      )
    ) {
      clearDay(tripId, day.dayNumber);
      clearRoute(tripId, day.dayNumber);
    }
  };

  return (
    <DroppableDay
      tripId={tripId}
      dayNumber={day.dayNumber}
      variant="panel"
    >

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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-red-50 hover:text-red-500"
            >
              <Trash2 className="h-4 w-4" />

              Clear Day
            </button>
          )}

        </div>

        {/* Daily Statistics */}

        <div className="my-6 grid grid-cols-2 gap-3">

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
              {formatTravelDuration(
                totalStayMinutes * 60
              )}
            </p>

          </div>

          <div className="rounded-xl bg-violet-50 p-3">

            <Footprints className="mb-2 h-4 w-4 text-violet-600" />

            <p className="text-xs text-slate-500">
              Walking Time
            </p>

            <p className="mt-1 text-lg font-bold text-violet-600">
              {validRoute
                ? formatTravelDuration(
                    validRoute.totalDurationSeconds
                  )
                : "—"}
            </p>

            {validRoute && (
              <p className="mt-1 text-xs text-slate-500">
                {formatDistance(
                  validRoute.totalDistanceMeters
                )}
              </p>
            )}

          </div>

          <div className="rounded-xl bg-emerald-50 p-3">

            <Wallet className="mb-2 h-4 w-4 text-emerald-600" />

            <p className="text-xs text-slate-500">
              Walking Cost
            </p>

            <p className="mt-1 text-lg font-bold text-emerald-600">
              {validRoute ? "Free" : "—"}
            </p>

          </div>

        </div>

        {/* Route Calculation */}

        <div className="mb-6">

          <WalkingRouteButton
            key={`${tripId}-${day.dayNumber}-${routeSignature}`}
            tripId={tripId}
            dayNumber={day.dayNumber}
            places={orderedPlaces}
          />

          {savedRoute && !validRoute && (
            <p className="mt-2 text-xs text-amber-600">
              Itinerary changed. Calculate routes again.
            </p>
          )}

        </div>

        {/* Sortable Itinerary */}

        <SortableContext
          items={dayItems.map(
            (item) => `itinerary-${item.id}`
          )}
          strategy={verticalListSortingStrategy}
        >

          {dayItems.length === 0 ? (

            <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 px-4 py-14 text-center">

              <CalendarPlus className="mb-4 h-12 w-12 text-slate-300" />

              <h3 className="font-semibold">
                Drop places here
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Drag saved places to Day {day.dayNumber}.
              </p>

            </div>

          ) : (

            <div>

              {dayItems.map((item, index) => {
                const place = placeMap.get(
                  item.placeId
                ) as SavedPlace;

                const nextItem =
                  dayItems[index + 1];

                const segment =
                  validRoute?.segments.find(
                    (segment) =>
                      segment.fromPlaceId === item.placeId &&
                      segment.toPlaceId === nextItem?.placeId
                  );

                return (
                  <SortableItineraryItem
                    key={item.id}
                    item={item}
                    place={place}
                  >

                    <ItineraryPlaceCard
                      place={place}
                      index={index}
                      isFirst={index === 0}
                      isLast={
                        index === dayItems.length - 1
                      }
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

                    {nextItem && (
                      <RouteSegment
                        segment={segment}
                      />
                    )}

                  </SortableItineraryItem>
                );
              })}

              <div className="mt-4 rounded-xl border-2 border-dashed border-slate-200 py-5 text-center text-xs text-slate-400">
                Drag another place here
              </div>

            </div>

          )}

        </SortableContext>

        {/* Total Time */}

        {dayItems.length > 0 && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">

            <div className="flex items-center justify-between gap-3">

              <span className="text-xs text-slate-500">
                Total Stay Time
              </span>

              <span className="text-sm font-semibold">
                {formatTravelDuration(
                  totalStayMinutes * 60
                )}
              </span>

            </div>

            <div className="mt-3 flex items-center justify-between gap-3">

              <span className="text-xs text-slate-500">
                Total Walking Time
              </span>

              <span className="text-sm font-semibold">
                {validRoute
                  ? formatTravelDuration(
                      totalTravelSeconds
                    )
                  : "—"}
              </span>

            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">

              <span className="text-sm font-semibold">
                Total Estimated Time
              </span>

              <span className="text-xl font-bold text-blue-600">
                {validRoute
                  ? formatTravelDuration(
                      totalEstimatedSeconds
                    )
                  : dayItems.length === 1
                    ? formatTravelDuration(
                        totalStayMinutes * 60
                      )
                    : "—"}
              </span>

            </div>

          </div>
        )}

      </section>

    </DroppableDay>
  );
}

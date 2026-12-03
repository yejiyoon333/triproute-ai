
import type { TripDay } from "../../types/trip";

import { formatShortDate } from "../../utils/date";
import { useItineraryStore } from "../../store/itineraryStore";

import DroppableDay from "./DroppableDay";

interface DaySelectorProps {
  tripId: string;
  days: TripDay[];
  selectedDay: number;
  onSelect: (day: number) => void;
}

export default function DaySelector({
  tripId,
  days,
  selectedDay,
  onSelect,
}: DaySelectorProps) {
  const items = useItineraryStore(
    (state) => state.items
  );

  return (
    <div className="flex gap-3 overflow-x-auto p-2">

      {days.map((day) => {
        const isSelected =
          selectedDay === day.dayNumber;

        const placeCount = items.filter(
          (item) =>
            item.tripId === tripId &&
            item.dayNumber === day.dayNumber
        ).length;

        return (
          <div
            key={day.dayNumber}
            className="shrink-0"
          >
            <DroppableDay
              tripId={tripId}
              dayNumber={day.dayNumber}
              variant="tab"
            >
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onSelect(day.dayNumber)
                }
                className={`min-w-28 cursor-pointer rounded-2xl border px-5 py-3 text-left transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                }`}
              >
                <p className="font-semibold">
                  Day {day.dayNumber}
                </p>

                <p
                  className={`mt-1 text-xs ${
                    isSelected
                      ? "text-blue-100"
                      : "text-slate-400"
                  }`}
                >
                  {formatShortDate(day.date)}
                </p>

                <div
                  className={`mt-3 border-t pt-2 text-xs ${
                    isSelected
                      ? "border-white/20 text-blue-100"
                      : "border-slate-100 text-slate-500"
                  }`}
                >
                  {placeCount}{" "}
                  {placeCount === 1
                    ? "place"
                    : "places"}
                </div>
              </button>
            </DroppableDay>
          </div>
        );
      })}

    </div>
  );
}

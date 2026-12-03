
import { CalendarPlus } from "lucide-react";

import { useItineraryStore } from "../../store/itineraryStore";

import type { TripDay } from "../../types/trip";
import { formatShortDate } from "../../utils/date";

interface AssignDaySelectProps {
  tripId: string;
  placeId: string;
  days: TripDay[];
}

export default function AssignDaySelect({
  tripId,
  placeId,
  days,
}: AssignDaySelectProps) {
  const item = useItineraryStore((state) =>
    state.items.find(
      (item) =>
        item.tripId === tripId &&
        item.placeId === placeId
    )
  );

  const assignPlace = useItineraryStore(
    (state) => state.assignPlace
  );

  const removeItem = useItineraryStore(
    (state) => state.removeItem
  );

  const handleChange = (value: string) => {
    if (value === "") {
      if (item) {
        removeItem(item.id);
      }

      return;
    }

    const dayNumber = Number(value);

    if (!days.some((day) => day.dayNumber === dayNumber)) {
      return;
    }

    assignPlace({
      tripId,
      placeId,
      dayNumber,
    });
  };

  return (
    <div className="flex items-center gap-2">

      <CalendarPlus
        className={`h-4 w-4 shrink-0 ${
          item
            ? "text-blue-600"
            : "text-slate-400"
        }`}
      />

      <select
        aria-label="Assign place to travel day"
        value={item?.dayNumber ?? ""}
        onChange={(event) =>
          handleChange(event.target.value)
        }
        className={`min-w-0 flex-1 cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium outline-none ${
          item
            ? "border-blue-200 bg-blue-50 text-blue-600"
            : "border-slate-200 bg-white text-slate-500"
        }`}
      >

        <option value="">
          Unassigned
        </option>

        {days.map((day) => (
          <option
            key={day.dayNumber}
            value={day.dayNumber}
          >
            Day {day.dayNumber} -{" "}
            {formatShortDate(day.date)}
          </option>
        ))}

      </select>
    </div>
  );
}

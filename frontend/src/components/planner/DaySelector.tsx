
import type { TripDay } from "../../types/trip";

import {
  formatShortDate,
} from "../../utils/date";

interface DaySelectorProps {
  days: TripDay[];
  selectedDay: number;
  onSelect: (day: number) => void;
}

export default function DaySelector({
  days,
  selectedDay,
  onSelect,
}: DaySelectorProps) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-3">

      {days.map((day) => {
        const isSelected =
          selectedDay === day.dayNumber;

        return (
          <button
            key={day.dayNumber}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(day.dayNumber)}
            className={`min-w-24 shrink-0 cursor-pointer rounded-2xl border px-5 py-3 text-left transition ${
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

          </button>
        );
      })}

    </div>
  );
}

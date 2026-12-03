
import {
  MapPin,
  Clock3,
  ChevronUp,
  ChevronDown,
  X,
} from "lucide-react";

import type { SavedPlace } from "../../types/place";

interface ItineraryPlaceCardProps {
  place: SavedPlace;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}

export default function ItineraryPlaceCard({
  place,
  index,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onRemove,
}: ItineraryPlaceCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-200">

      <div className="flex items-start gap-3">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
          {index + 1}
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="break-words font-semibold text-slate-900">
            {place.name}
          </h3>

          {place.address && (
            <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0" />

              <span>{place.address}</span>
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">

            <span className="capitalize">
              {place.category}
            </span>

            <span className="flex items-center gap-1">

              <Clock3 className="h-3.5 w-3.5" />

              {place.estimatedStayMinutes} min

            </span>

          </div>

        </div>

        <div className="flex items-center gap-1">

          <div className="flex flex-col">

            <button
              type="button"
              disabled={isFirst}
              aria-label={`Move ${place.name} up`}
              onClick={onMoveUp}
              className="cursor-pointer rounded-md p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-25"
            >
              <ChevronUp className="h-4 w-4" />
            </button>

            <button
              type="button"
              disabled={isLast}
              aria-label={`Move ${place.name} down`}
              onClick={onMoveDown}
              className="cursor-pointer rounded-md p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-25"
            >
              <ChevronDown className="h-4 w-4" />
            </button>

          </div>

          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${place.name} from itinerary`}
            title="Remove from itinerary"
            className="cursor-pointer rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
          >
            <X className="h-4 w-4" />
          </button>

        </div>

      </div>

      {place.notes && (
        <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
          {place.notes}
        </div>
      )}

    </article>
  );
}

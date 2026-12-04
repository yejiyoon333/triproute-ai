
import {
  Footprints,
  Route,
} from "lucide-react";

import type {
  RouteSegmentData,
} from "../../types/route";

import {
  formatDistance,
  formatTravelDuration,
} from "../../types/route";

interface RouteSegmentProps {
  segment?: RouteSegmentData;
}

export default function RouteSegment({
  segment,
}: RouteSegmentProps) {
  if (!segment) {
    return (
      <div className="flex items-center gap-3 px-5 py-4">

        <div className="h-9 border-l-2 border-dashed border-slate-300" />

        <Route className="h-4 w-4 text-slate-400" />

        <span className="text-xs text-slate-400">
          Travel route not calculated
        </span>

      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 py-3 pl-5">

      <div className="h-16 border-l-2 border-dashed border-blue-300" />

      <div className="min-w-0 flex-1 rounded-xl border border-blue-100 bg-blue-50/60 p-3">

        <div className="flex items-center gap-2">

          <Footprints className="h-4 w-4 text-blue-600" />

          <span className="text-xs font-semibold text-blue-600">
            Walking
          </span>

          <span className="ml-auto text-xs font-semibold text-emerald-600">
            Free
          </span>

        </div>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">

          <span>
            {formatDistance(
              segment.distanceMeters
            )}
          </span>

          <span className="font-semibold">
            {formatTravelDuration(
              segment.durationSeconds
            )}
          </span>

        </div>

      </div>

    </div>
  );
}

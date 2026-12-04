
import {
  Polyline,
  Tooltip,
} from "react-leaflet";

import {
  useRouteStore,
} from "../../store/routeStore";

import {
  usePlaceStore,
} from "../../store/placeStore";

import {
  useItineraryStore,
} from "../../store/itineraryStore";

import {
  hasCoordinates,
} from "../../types/map";

import {
  createRouteSignature,
  formatDistance,
  formatTravelDuration,
} from "../../types/route";

interface WalkingRouteLayerProps {
  tripId: string;
  dayNumber: number;
}

export default function WalkingRouteLayer({
  tripId,
  dayNumber,
}: WalkingRouteLayerProps) {
  const places = usePlaceStore(
    (state) => state.places
  );

  const items = useItineraryStore(
    (state) => state.items
  );

  const route = useRouteStore(
    (state) =>
      state.routes.find(
        (item) =>
          item.tripId === tripId &&
          item.dayNumber === dayNumber
      )
  );

  const dayItems = items.filter(
    (item) =>
      item.tripId === tripId &&
      item.dayNumber === dayNumber
  );

  const placeMap = new Map(
    places
      .filter(
        (place) => place.tripId === tripId
      )
      .map((place) => [
        place.id,
        place,
      ])
  );

  const locations = dayItems.flatMap(
    (item) => {
      const place = placeMap.get(item.placeId);

      if (!place || !hasCoordinates(place)) {
        return [];
      }

      return [{
        id: place.id,
        latitude: place.latitude,
        longitude: place.longitude,
      }];
    }
  );

  const signature =
    createRouteSignature(locations);

  if (
    !route ||
    locations.length !== dayItems.length ||
    route.signature !== signature
  ) {
    return null;
  }

  return (
    <>
      {route.data.segments.map(
        (segment) => (
          <Polyline
            key={
              `${segment.fromPlaceId}-${segment.toPlaceId}`
            }
            positions={segment.geometry}
            pathOptions={{
              color: "#2563eb",
              weight: 5,
              opacity: 0.85,
            }}
          >

            <Tooltip sticky>
              Walking ·{" "}
              {formatDistance(
                segment.distanceMeters
              )}
              {" · "}
              {formatTravelDuration(
                segment.durationSeconds
              )}
            </Tooltip>

          </Polyline>
        )
      )}
    </>
  );
}

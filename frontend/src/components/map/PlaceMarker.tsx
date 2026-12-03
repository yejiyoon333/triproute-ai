
import { useMemo } from "react";

import L from "leaflet";

import {
  Marker,
  Popup,
  Tooltip,
} from "react-leaflet";

import {
  Clock3,
  ExternalLink,
  MapPin,
} from "lucide-react";

import type { MapPlace } from "../../types/map";

interface PlaceMarkerProps {
  place: MapPlace;
}

export default function PlaceMarker({
  place,
}: PlaceMarkerProps) {
  const isPlanned = place.order !== undefined;

  const markerIcon = useMemo(
    () =>
      L.divIcon({
        className: "trip-marker-container",

        html: `
          <div class="trip-marker ${
            isPlanned
              ? "trip-marker-planned"
              : "trip-marker-saved"
          }">
            ${isPlanned ? place.order : "•"}
          </div>
        `,

        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -20],
        tooltipAnchor: [0, -20],
      }),

    [isPlanned, place.order]
  );

  const openStreetMapUrl =
    `https://www.openstreetmap.org/` +
    `?mlat=${place.latitude}` +
    `&mlon=${place.longitude}` +
    `#map=17/${place.latitude}/${place.longitude}`;

  const googleMapsParams = new URLSearchParams({
    api: "1",
    query: `${place.latitude},${place.longitude}`,
  });

  if (place.googlePlaceId) {
    googleMapsParams.set(
      "query_place_id",
      place.googlePlaceId
    );
  }

  const googleMapsUrl =
    `https://www.google.com/maps/search/?${googleMapsParams}`;

  return (
    <Marker
      position={[
        place.latitude,
        place.longitude,
      ]}
      icon={markerIcon}
      title={place.name}
    >

      <Tooltip direction="top">
        {isPlanned ? `${place.order}. ` : ""}
        {place.name}
      </Tooltip>

      <Popup>

        <div className="min-w-[180px] max-w-[240px] text-slate-900">

          {isPlanned && (
            <div className="mb-2 inline-flex rounded-lg bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-600">
              Stop {place.order}
            </div>
          )}

          <h3 className="text-base font-bold">
            {place.name}
          </h3>

          <p className="text-xs capitalize text-blue-600">
            {place.category}
          </p>

          {place.address && (
            <div className="mt-3 flex items-start gap-2 text-xs text-slate-500">

              <MapPin className="h-4 w-4 shrink-0" />

              <span>{place.address}</span>

            </div>
          )}

          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">

            <Clock3 className="h-4 w-4" />

            {place.estimatedStayMinutes} min

          </div>

          {place.notes && (
            <p className="mt-3 whitespace-pre-wrap text-xs text-slate-500">
              {place.notes}
            </p>
          )}

          <div className="mt-4 space-y-2 border-t border-slate-200 pt-3">

            <a
              href={openStreetMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs font-medium hover:underline"
            >
              Open in OpenStreetMap

              <ExternalLink className="h-3 w-3" />
            </a>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs font-medium hover:underline"
            >
              Open in Google Maps

              <ExternalLink className="h-3 w-3" />
            </a>

          </div>

        </div>

      </Popup>

    </Marker>
  );
}

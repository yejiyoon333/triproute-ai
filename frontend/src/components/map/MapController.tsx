
import { useEffect } from "react";

import L from "leaflet";

import { useMap } from "react-leaflet";

import type { MapPlace } from "../../types/map";

interface MapControllerProps {
  places: MapPlace[];
  resetKey: number;
}

export default function MapController({
  places,
  resetKey,
}: MapControllerProps) {
  const map = useMap();

  useEffect(() => {
    if (places.length === 0) {
      map.setView([20, 0], 2);
      return;
    }

    if (places.length === 1) {
      map.setView(
        [
          places[0].latitude,
          places[0].longitude,
        ],
        15
      );

      return;
    }

    const bounds = L.latLngBounds(
      places.map((place) => [
        place.latitude,
        place.longitude,
      ])
    );

    map.fitBounds(bounds, {
      padding: [50, 50],
      maxZoom: 16,
      animate: false,
    });

  }, [map, places, resetKey]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize({
        pan: false,
      });
    });

    observer.observe(map.getContainer());

    return () => {
      observer.disconnect();
    };
  }, [map]);

  return null;
}


import axios from "axios";

import type {
  PlaceSearchResponse,
} from "../types/geocoding";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:8000";

export async function searchPlaces(
  query: string,
  destination: string
): Promise<PlaceSearchResponse> {
  const response =
    await axios.get<PlaceSearchResponse>(
      `${API_URL}/api/places/search`,
      {
        params: {
          q: query.trim(),
          destination: destination.trim(),
        },

        timeout: 20000,
      }
    );

  return response.data;
}

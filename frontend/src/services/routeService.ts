
import axios from "axios";

import type {
  RouteLocation,
  WalkingRouteResponse,
} from "../types/route";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:8000";

export async function calculateWalkingRoute(
  locations: RouteLocation[]
): Promise<WalkingRouteResponse> {
  const response =
    await axios.post<WalkingRouteResponse>(
      `${API_URL}/api/routes/walking`,
      {
        locations,
      },
      {
        timeout: 40000,
      }
    );

  return response.data;
}


export interface ItineraryItem {
  id: string;
  tripId: string;
  placeId: string;
  dayNumber: number;
  createdAt: string;
}

export interface AssignPlaceInput {
  tripId: string;
  placeId: string;
  dayNumber: number;
}

export type MoveDirection = "up" | "down";

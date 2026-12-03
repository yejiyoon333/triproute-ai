
import type { TripDay } from "../types/trip";

export function calculateTripDays(
  startDate: string,
  endDate: string
): number {
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);

  const difference = end.getTime() - start.getTime();

  return Math.floor(difference / 86400000) + 1;
}

export function formatTripDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }
  );
}

export function formatShortDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }
  );
}

export function formatDayOfWeek(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      timeZone: "UTC",
    }
  );
}

export function generateTripDays(
  startDate: string,
  endDate: string
): TripDay[] {
  const totalDays = calculateTripDays(
    startDate,
    endDate
  );

  if (!Number.isFinite(totalDays) || totalDays <= 0) {
    return [];
  }

  const start = new Date(`${startDate}T00:00:00Z`);

  return Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(start);

    date.setUTCDate(start.getUTCDate() + index);

    return {
      dayNumber: index + 1,
      date: date.toISOString().split("T")[0],
    };
  });
}

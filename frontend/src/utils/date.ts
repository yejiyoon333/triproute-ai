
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


import {
  MapPin,
  Clock3,
  Wallet,
  CalendarDays,
} from "lucide-react";

interface TripSummaryProps {
  totalDays: number;
  savedPlacesCount: number;
  plannedPlacesCount: number;
}

export default function TripSummary({
  totalDays,
  savedPlacesCount,
  plannedPlacesCount,
}: TripSummaryProps) {
  const items = [
    {
      icon: CalendarDays,
      label: "Trip Duration",
      value: `${totalDays} Days`,
      description: "Total travel days",
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: MapPin,
      label: "Saved Places",
      value: String(savedPlacesCount),
      description: `${plannedPlacesCount} planned · ${savedPlacesCount - plannedPlacesCount} unassigned`,
      color: "bg-violet-50 text-violet-600",
    },
    {
      icon: Clock3,
      label: "Travel Time",
      value: "—",
      description: "Not calculated yet",
      color: "bg-orange-50 text-orange-600",
    },
    {
      icon: Wallet,
      label: "Transport Cost",
      value: "—",
      description: "Not calculated yet",
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

      {items.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >

            <div
              className={`mb-4 inline-flex rounded-xl p-2.5 ${item.color}`}
            >
              <Icon className="h-5 w-5" />
            </div>

            <p className="text-sm text-slate-500">
              {item.label}
            </p>

            <p className="mt-2 text-2xl font-bold">
              {item.value}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              {item.description}
            </p>

          </div>
        );
      })}

    </div>
  );
}

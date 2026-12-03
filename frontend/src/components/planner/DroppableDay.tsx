
import type { ReactNode } from "react";
import { useDroppable } from "@dnd-kit/core";

interface DroppableDayProps {
  tripId: string;
  dayNumber: number;
  variant?: "tab" | "panel";
  children: ReactNode;
}

export default function DroppableDay({
  tripId,
  dayNumber,
  variant = "panel",
  children,
}: DroppableDayProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `day-${variant}-${tripId}-${dayNumber}`,
    data: {
      type: "day",
      tripId,
      dayNumber,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl transition-all ${
        isOver
          ? "bg-blue-50 ring-2 ring-blue-500 ring-offset-2"
          : ""
      }`}
    >
      {children}
    </div>
  );
}

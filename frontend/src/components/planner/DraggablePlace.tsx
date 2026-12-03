
import type { ReactNode } from "react";
import { useDraggable } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";

import type { SavedPlace } from "../../types/place";

interface DraggablePlaceProps {
  place: SavedPlace;
  children: ReactNode;
}

export default function DraggablePlace({
  place,
  children,
}: DraggablePlaceProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    isDragging,
  } = useDraggable({
    id: `saved-place-${place.id}`,
    data: {
      type: "saved-place",
      tripId: place.tripId,
      placeId: place.id,
      name: place.name,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`relative transition-opacity ${
        isDragging ? "opacity-30" : "opacity-100"
      }`}
    >
      <div className="flex items-start gap-1">
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag ${place.name}`}
          title="Drag to a travel day"
          className="mt-4 cursor-grab touch-none rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600 active:cursor-grabbing"
        >
          <GripVertical className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}

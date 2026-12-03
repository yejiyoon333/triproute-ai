
import type { ReactNode } from "react";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

import type {
  ItineraryItem,
} from "../../types/itinerary";

import type {
  SavedPlace,
} from "../../types/place";

interface SortableItineraryItemProps {
  item: ItineraryItem;
  place: SavedPlace;
  children: ReactNode;
}

export default function SortableItineraryItem({
  item,
  place,
  children,
}: SortableItineraryItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `itinerary-${item.id}`,
    data: {
      type: "itinerary-item",
      itemId: item.id,
      tripId: item.tripId,
      placeId: item.placeId,
      dayNumber: item.dayNumber,
      name: place.name,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative"
    >
      <div className="flex items-start gap-1">

        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${place.name}`}
          title="Drag to change visit order"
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

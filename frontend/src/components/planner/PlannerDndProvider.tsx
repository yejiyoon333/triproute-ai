
import { useState } from "react";
import type { ReactNode } from "react";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  pointerWithin,
  closestCenter,
} from "@dnd-kit/core";

import type {
  DragStartEvent,
  DragEndEvent,
  CollisionDetection,
} from "@dnd-kit/core";

import {
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";

import {
  MapPin,
  GripVertical,
} from "lucide-react";

import { useItineraryStore } from "../../store/itineraryStore";
import { usePlaceStore } from "../../store/placeStore";

import type { TripDay } from "../../types/trip";

interface PlannerDndProviderProps {
  tripId: string;
  days: TripDay[];
  onSelectDay: (day: number) => void;
  children: ReactNode;
}

const detectCollision: CollisionDetection = (args) => {
  if (args.pointerCoordinates) {
    const collisions = pointerWithin(args);

    const sortableCollisions = collisions.filter(
      (collision) => {
        const container =
          args.droppableContainers.find(
            (item) => item.id === collision.id
          );

        return (
          container?.data.current?.type ===
          "itinerary-item"
        );
      }
    );

    return sortableCollisions.length > 0
      ? sortableCollisions
      : collisions;
  }

  return closestCenter(args);
};

export default function PlannerDndProvider({
  tripId,
  days,
  onSelectDay,
  children,
}: PlannerDndProviderProps) {
  const [activeName, setActiveName] =
    useState<string | null>(null);

  const assignPlace = useItineraryStore(
    (state) => state.assignPlace
  );

  const reorderItems = useItineraryStore(
    (state) => state.reorderItems
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),

    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (
    event: DragStartEvent
  ) => {
    const data = event.active.data.current;

    setActiveName(data?.name ?? null);
  };

  const handleDragEnd = (
    event: DragEndEvent
  ) => {
    setActiveName(null);

    const { active, over } = event;

    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || !overData) return;

    if (
      activeData.tripId !== tripId ||
      overData.tripId !== tripId
    ) {
      return;
    }

    if (
      activeData.type !== "saved-place" &&
      activeData.type !== "itinerary-item"
    ) {
      return;
    }

    const placeExists = usePlaceStore
      .getState()
      .places.some(
        (place) =>
          place.id === activeData.placeId &&
          place.tripId === tripId
      );

    if (!placeExists) return;

    const targetDay = Number(overData.dayNumber);

    if (
      !days.some(
        (day) => day.dayNumber === targetDay
      )
    ) {
      return;
    }

    // Drop onto a day tab or daily itinerary panel
    if (overData.type === "day") {
      assignPlace({
        tripId,
        placeId: activeData.placeId,
        dayNumber: targetDay,
      });

      onSelectDay(targetDay);

      return;
    }

    // Drop onto another itinerary item
    if (overData.type === "itinerary-item") {
      if (activeData.type === "itinerary-item") {
        if (activeData.dayNumber === targetDay) {
          reorderItems(
            tripId,
            targetDay,
            activeData.itemId,
            overData.itemId
          );
        } else {
          assignPlace({
            tripId,
            placeId: activeData.placeId,
            dayNumber: targetDay,
          });
        }
      } else {
        assignPlace({
          tripId,
          placeId: activeData.placeId,
          dayNumber: targetDay,
        });
      }

      onSelectDay(targetDay);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectCollision}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveName(null)}
    >
      {children}

      <DragOverlay>
        {activeName !== null ? (
          <div className="flex max-w-xs items-center gap-3 rounded-xl border-2 border-blue-400 bg-white p-4 shadow-xl">

            <GripVertical className="h-5 w-5 shrink-0 text-slate-400" />

            <MapPin className="h-5 w-5 shrink-0 text-blue-600" />

            <span className="break-words text-sm font-semibold text-slate-900">
              {activeName}
            </span>

          </div>
        ) : null}
      </DragOverlay>

    </DndContext>
  );
}


import { useState } from "react";
import type { FormEvent } from "react";
import { X, Plane } from "lucide-react";
import type { CreateTripInput } from "../types/trip";
import { calculateTripDays } from "../utils/date";

interface CreateTripModalProps {
  onClose: () => void;
  onCreate: (input: CreateTripInput) => void;
}

export default function CreateTripModal({
  onClose,
  onCreate,
}: CreateTripModalProps) {
  const [name, setName] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const validDates =
    startDate &&
    endDate &&
    endDate >= startDate;

  const days = validDates
    ? calculateTripDays(startDate, endDate)
    : 0;

  const isValid =
    name.trim() !== "" &&
    destination.trim() !== "" &&
    Boolean(validDates);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid) return;

    onCreate({
      name: name.trim(),
      destination: destination.trim(),
      startDate,
      endDate,
    });

    onClose();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-trip-title"
        className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >

        <div className="mb-7 flex items-start justify-between">

          <div>
            <div className="mb-4 inline-flex rounded-2xl bg-blue-50 p-3">
              <Plane className="h-7 w-7 text-blue-600" />
            </div>

            <h2
              id="create-trip-title"
              className="text-2xl font-bold text-slate-900"
            >
              Create a new trip
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Start planning your next adventure.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-full p-2 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              Trip Name
            </span>

            <input
              autoFocus
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tokyo Adventure"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              Destination
            </span>

            <input
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Tokyo, Japan"
              className={inputClass}
            />
          </label>

          <div className="grid grid-cols-2 gap-4">

            <label>
              <span className="mb-2 block text-sm font-semibold">
                Start Date
              </span>

              <input
                required
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);

                  if (endDate < e.target.value) {
                    setEndDate("");
                  }
                }}
                className={inputClass}
              />
            </label>

            <label>
              <span className="mb-2 block text-sm font-semibold">
                End Date
              </span>

              <input
                required
                type="date"
                min={startDate || undefined}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          {days > 0 && (
            <div className="rounded-xl bg-blue-50 p-4 text-sm font-medium text-blue-700">
              Your trip will last {days}{" "}
              {days === 1 ? "day" : "days"}.
            </div>
          )}

          <div className="flex gap-3 pt-3">

            <button
              type="button"
              onClick={onClose}
              className="flex-1 cursor-pointer rounded-xl border border-slate-200 py-3 font-medium hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!isValid}
              className="flex-1 cursor-pointer rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Create Trip
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}

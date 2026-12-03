
import {
  Footprints,
  Bus,
  TrainFront,
  Settings2,
} from "lucide-react";

import type {
  TransportMode,
  TransportPreferences,
  OptimizationPreference,
} from "../../types/trip";

interface TransportSettingsProps {
  preferences: TransportPreferences;

  onChange: (
    preferences: Partial<TransportPreferences>
  ) => void;
}

export default function TransportSettings({
  preferences,
  onChange,
}: TransportSettingsProps) {

  const modes = [
    {
      id: "walking" as TransportMode,
      label: "Walking",
      icon: Footprints,
    },
    {
      id: "bus" as TransportMode,
      label: "Bus",
      icon: Bus,
    },
    {
      id: "subway" as TransportMode,
      label: "Subway",
      icon: TrainFront,
    },
  ];

  const options = [
    {
      id: "fastest" as OptimizationPreference,
      label: "Fastest",
      description: "Minimize travel time",
    },
    {
      id: "cheapest" as OptimizationPreference,
      label: "Cheapest",
      description: "Minimize transport cost",
    },
    {
      id: "balanced" as OptimizationPreference,
      label: "Balanced",
      description: "Balance time and cost",
    },
  ];

  const toggleMode = (mode: TransportMode) => {
    const current = preferences.allowedModes;

    if (current.includes(mode)) {

      if (current.length === 1) return;

      onChange({
        allowedModes: current.filter(
          (item) => item !== mode
        ),
      });

    } else {

      onChange({
        allowedModes: [...current, mode],
      });

    }
  };

  const walkingEnabled =
    preferences.allowedModes.includes("walking");

  return (
    <section className="space-y-7 rounded-3xl border border-slate-200 bg-white p-6">

      <div className="flex items-center gap-3">

        <Settings2 className="h-5 w-5 text-blue-600" />

        <h2 className="text-lg font-semibold">
          Transportation Preferences
        </h2>

      </div>

      {/* Allowed transport modes */}

      <div>

        <h3 className="mb-3 text-sm font-semibold">
          Transportation Modes
        </h3>

        <div className="grid grid-cols-3 gap-3">

          {modes.map((mode) => {
            const Icon = mode.icon;

            const selected =
              preferences.allowedModes.includes(
                mode.id
              );

            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleMode(mode.id)}
                className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-4 text-sm transition ${
                  selected
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-slate-200 text-slate-400 hover:bg-slate-50"
                }`}
              >

                <Icon className="h-6 w-6" />

                {mode.label}

              </button>
            );
          })}

        </div>

        <p className="mt-3 text-xs text-slate-500">
          Select at least one transportation mode.
        </p>

      </div>

      {/* Walking preference */}

      <div className={!walkingEnabled ? "opacity-40" : ""}>

        <div className="mb-4 flex items-center justify-between">

          <div className="flex items-center gap-2">

            <Footprints className="h-5 w-5 text-slate-500" />

            <h3 className="text-sm font-semibold">
              Walking Preference
            </h3>

          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-600">
            {preferences.walkingThreshold} min
          </span>

        </div>

        <input
          type="range"
          aria-label="Walking preference in minutes"
          min={0}
          max={60}
          step={5}
          disabled={!walkingEnabled}
          value={preferences.walkingThreshold}
          onChange={(event) =>
            onChange({
              walkingThreshold: Number(
                event.target.value
              ),
            })
          }
          className="w-full cursor-pointer accent-blue-600"
        />

        <div className="mt-2 flex justify-between text-xs text-slate-400">

          <span>0 min</span>
          <span>15 min</span>
          <span>30 min</span>
          <span>45 min</span>
          <span>60 min</span>

        </div>

        <p className="mt-4 text-sm leading-6 text-slate-500">

          {!walkingEnabled
            ? "Walking preference is disabled."
            : preferences.walkingThreshold === 0
            ? "Automatic walking preference is disabled."
            : `Prefer walking when the walking route takes ${preferences.walkingThreshold} minutes or less.`}

        </p>

      </div>

      {/* Optimization preference */}

      <div>

        <h3 className="mb-3 text-sm font-semibold">
          Optimization Preference
        </h3>

        <div className="grid gap-3 sm:grid-cols-3">

          {options.map((option) => {
            const selected =
              preferences.optimizationPreference ===
              option.id;

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onChange({
                    optimizationPreference: option.id,
                  })
                }
                className={`cursor-pointer rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >

                <p
                  className={`text-sm font-semibold ${
                    selected
                      ? "text-blue-600"
                      : "text-slate-700"
                  }`}
                >
                  {option.label}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {option.description}
                </p>

              </button>
            );
          })}

        </div>

      </div>

    </section>
  );
}

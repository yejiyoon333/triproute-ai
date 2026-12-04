
import { useState, useRef } from "react";
import axios from "axios";

import {
  Search,
  MapPin,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { searchPlaces } from "../../services/placeService";

import type {
  GeocodingResult,
} from "../../types/geocoding";

interface PlaceSearchProps {
  destination: string;
  onSelect: (result: GeocodingResult) => void;
}

export default function PlaceSearch({
  destination,
  onSelect,
}: PlaceSearchProps) {
  const [query, setQuery] = useState("");

  const [results, setResults] =
    useState<GeocodingResult[]>([]);

  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [hasSearched, setHasSearched] =
    useState(false);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [useDestination, setUseDestination] =
    useState(true);

  const requestInProgress = useRef(false);

  const handleSearch = async () => {
    if (
      query.trim().length < 2 ||
      requestInProgress.current
    ) {
      return;
    }

    requestInProgress.current = true;

    setIsLoading(true);
    setError(null);
    setResults([]);
    setSelectedId(null);
    setHasSearched(false);

    try {
      const response = await searchPlaces(
        query,
        useDestination ? destination : ""
      );

      setResults(response.results);
      setHasSearched(true);

    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const detail =
          error.response?.data?.detail;

        setError(
          typeof detail === "string"
            ? detail
            : "Unable to search for places."
        );
      } else {
        setError(
          "An unexpected error occurred."
        );
      }

    } finally {
      requestInProgress.current = false;
      setIsLoading(false);
    }
  };

  const handleSelect = (
    result: GeocodingResult
  ) => {
    setSelectedId(result.id);
    onSelect(result);
  };

  return (
    <section className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">

      {/* Search Header */}

      <div className="flex items-center gap-2">

        <Search className="h-5 w-5 text-blue-600" />

        <h3 className="text-sm font-semibold">
          Search Place
        </h3>

      </div>

      {/* Search Input */}

      <div className="flex gap-2">

        <input
          value={query}
          disabled={isLoading}
          maxLength={200}
          onChange={(event) => {
            setQuery(event.target.value);
            setResults([]);
            setHasSearched(false);
            setSelectedId(null);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void handleSearch();
            }
          }}
          aria-label="Search place"
          placeholder="Search a place..."
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
        />

        <button
          type="button"
          disabled={
            isLoading ||
            query.trim().length < 2
          }
          onClick={() => void handleSearch()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >

          {isLoading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}

          Search

        </button>

      </div>

      {/* Destination Filter */}

      {destination && (
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">

          <input
            type="checkbox"
            checked={useDestination}
            disabled={isLoading}
            onChange={(event) => {
              setUseDestination(event.target.checked);
              setResults([]);
              setHasSearched(false);
              setSelectedId(null);
            }}
            className="accent-blue-600"
          />

          Include destination: {destination}

        </label>
      )}

      {/* Error Message */}

      {error && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-600">

          <AlertCircle className="h-4 w-4 shrink-0" />

          {error}

        </div>
      )}

      {/* Loading State */}

      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-5 text-sm text-slate-500">

          <LoaderCircle className="h-5 w-5 animate-spin text-blue-600" />

          Searching places...

        </div>
      )}

      {/* No Results */}

      {hasSearched &&
        results.length === 0 &&
        !isLoading && (

          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center">

            <p className="text-sm font-medium">
              No places found
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Try another name or change
              the destination filter.
            </p>

          </div>
        )}

      {/* Search Results */}

      {results.length > 0 && (
        <div className="space-y-2">

          <p className="text-xs font-medium text-slate-500">
            {results.length} results found
          </p>

          <div className="max-h-60 space-y-2 overflow-y-auto">

            {results.map((result) => {
              const isSelected =
                selectedId === result.id;

              return (
                <button
                  key={result.id}
                  type="button"
                  onClick={() =>
                    handleSelect(result)
                  }
                  className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200 bg-white hover:border-blue-300"
                  }`}
                >

                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />

                  <div className="min-w-0 flex-1">

                    <p className="break-words text-sm font-semibold">
                      {result.name}
                    </p>

                    <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                      {result.address}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-400">
                      {result.latitude.toFixed(5)}
                      {", "}
                      {result.longitude.toFixed(5)}
                    </p>

                  </div>

                  {isSelected && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                  )}

                </button>
              );
            })}

          </div>

        </div>
      )}

      {/* Attribution */}

      <p className="text-[10px] text-slate-400">

        Search data ©{" "}

        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          OpenStreetMap contributors
        </a>

      </p>

    </section>
  );
}

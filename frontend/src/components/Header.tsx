
import {
  MapPinned,
  CircleUserRound,
} from "lucide-react";

import { Link } from "react-router-dom";

interface HeaderProps {
  backendStatus: string;
}

export default function Header({
  backendStatus,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">

      <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-6">

        <Link
          to="/"
          className="flex items-center gap-3"
        >

          <div className="rounded-xl bg-blue-600 p-2.5">

            <MapPinned className="h-6 w-6 text-white" />

          </div>

          <span className="text-xl font-bold tracking-tight">

            TripRoute AI

          </span>

        </Link>

        <nav className="hidden items-center gap-8 md:flex">

          <Link
            to="/"
            className="font-semibold text-blue-600"
          >
            My Trips
          </Link>

          <span className="text-slate-400">
            Saved Places
          </span>

          <span className="text-slate-400">
            Explore
          </span>

        </nav>

        <div className="flex items-center gap-5">

          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">

            <span
              className={`h-2 w-2 rounded-full ${
                backendStatus === "Connected"
                  ? "bg-green-500"
                  : backendStatus === "Disconnected"
                  ? "bg-red-500"
                  : "bg-yellow-500"
              }`}
            />

            {backendStatus}

          </div>

          <CircleUserRound className="h-8 w-8 text-slate-400" />

        </div>

      </div>

    </header>
  );
}

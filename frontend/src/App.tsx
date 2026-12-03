
import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
} from "react-router-dom";

import Header from "./components/Header";
import MyTrips from "./pages/MyTrips";
import TripDetail from "./pages/TripDetail";

import { checkHealth } from "./services/api";

function TripDetailRoute() {
  const { tripId } = useParams();

  return <TripDetail key={tripId} />;
}

function App() {
  const [backendStatus, setBackendStatus] =
    useState("Connecting...");

  useEffect(() => {
    checkHealth()
      .then((response) => {
        setBackendStatus(
          response.status === "healthy"
            ? "Connected"
            : "Disconnected"
        );
      })
      .catch(() => {
        setBackendStatus("Disconnected");
      });
  }, []);

  return (
    <BrowserRouter>

      <div className="min-h-screen bg-slate-50 text-slate-900">

        <Header backendStatus={backendStatus} />

        <Routes>

          <Route
            path="/"
            element={<MyTrips />}
          />

          <Route
            path="/trips/:tripId"
            element={<TripDetailRoute />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </div>

    </BrowserRouter>
  );
}

export default App;

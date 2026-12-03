
import { useEffect, useState } from "react";

import Header from "./components/Header";
import MyTrips from "./pages/MyTrips";
import { checkHealth } from "./services/api";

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
    <div className="min-h-screen bg-slate-50 text-slate-900">

      <Header backendStatus={backendStatus} />

      <MyTrips />

    </div>
  );
}

export default App;

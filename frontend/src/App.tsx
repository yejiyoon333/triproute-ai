
import { useEffect, useState } from "react";
import { checkHealth } from "./services/api";

function App() {
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    checkHealth()
      .then((response) => {
        setStatus(
          response.status === "healthy"
            ? "Connected"
            : "Disconnected"
        );
      })
      .catch(() => {
        setStatus("Disconnected");
      });
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
      <h1 className="mb-4 text-4xl font-bold text-slate-900">
        TripRoute AI
      </h1>

      <div className="flex items-center gap-2">
        <span
          className={`h-3 w-3 rounded-full ${
            status === "Connected"
              ? "bg-green-500"
              : status === "Disconnected"
              ? "bg-red-500"
              : "bg-yellow-500"
          }`}
        />

        <p className="text-lg text-slate-600">
          Backend: {status}
        </p>
      </div>
    </div>
  );
}

export default App;

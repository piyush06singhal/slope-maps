"use client";

import { useState } from "react";
import { nodes } from "@/lib/building";

type RouteStep = {
  from: string;
  to: string;
  instruction: string;
  distance: number;
  stepFree: boolean;
};

type RouteResponse = {
  route: RouteStep[];
  totalDistanceMetres: number;
  estimatedWalkingTimeSeconds: number;
};

export default function Home() {
  const [from, setFrom] = useState("gate-1");
  const [to, setTo] = useState("food-court");
  const [stepFreeOnly, setStepFreeOnly] = useState(false);
  const [result, setResult] = useState<RouteResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function findRoute(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, stepFreeOnly }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error?.message ?? "Unable to find a route.");
        return;
      }
      setResult(data);
    } catch {
      setError("Unable to connect to the route service.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="route-card" aria-labelledby="page-title">
        <header>
          <p className="eyebrow">Indoor navigation</p>
          <h1 id="page-title">Find your route</h1>
        </header>

        <form onSubmit={findRoute}>
          <label>
            Starting point
            <select value={from} onChange={(event) => setFrom(event.target.value)}>
              {nodes.map((node) => (
                <option key={node.id} value={node.id}>{node.name}</option>
              ))}
            </select>
          </label>

          <label>
            Destination
            <select value={to} onChange={(event) => setTo(event.target.value)}>
              {nodes.map((node) => (
                <option key={node.id} value={node.id}>{node.name}</option>
              ))}
            </select>
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={stepFreeOnly}
              onChange={(event) => setStepFreeOnly(event.target.checked)}
            />
            <span>Step-free route only</span>
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Finding route..." : "Find route"}
          </button>
        </form>

        {error && <div className="error" role="alert">{error}</div>}

        {result && (
          <section className="result" aria-live="polite">
            <div className="summary">
              <div>
                <span>Distance</span>
                <strong>{result.totalDistanceMetres} m</strong>
              </div>
              <div>
                <span>Walking time</span>
                <strong>{result.estimatedWalkingTimeSeconds} sec</strong>
              </div>
            </div>
            <ol>
              {result.route.map((step, index) => (
                <li key={`${step.from}-${step.to}-${index}`}>
                  <div className="step-number">{index + 1}</div>
                  <div>
                    <p>{step.instruction}</p>
                    <span>{step.distance} m</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </section>
    </main>
  );
}

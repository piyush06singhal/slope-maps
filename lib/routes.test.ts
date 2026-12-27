import { describe, expect, it } from "vitest";
import { findRoute, RouteError } from "./routes";

describe("findRoute", () => {
  it("returns the normal shortest route", () => {
    const result = findRoute({
      from: "gate-1",
      to: "food-court",
      stepFreeOnly: false,
    });

    expect(result.totalDistanceMetres).toBe(100);
    expect(result.estimatedWalkingTimeSeconds).toBe(84);
    expect(result.route.map((step) => step.to)).toEqual([
      "lobby",
      "escalator",
      "food-court",
    ]);
  });

  it("uses the lift and avoids the escalator for a step-free route", () => {
    const result = findRoute({
      from: "gate-1",
      to: "food-court",
      stepFreeOnly: true,
    });

    expect(result.totalDistanceMetres).toBe(125);
    expect(result.route.map((step) => step.to)).toEqual([
      "lobby",
      "lift",
      "food-court",
    ]);
    expect(result.route.every((step) => step.stepFree)).toBe(true);
  });

  it("generates readable instructions when travelling in reverse", () => {
    const result = findRoute({
      from: "food-court",
      to: "gate-1",
      stepFreeOnly: false,
    });

    expect(result.totalDistanceMetres).toBe(100);
    expect(result.route.map((step) => step.from)).toEqual([
      "food-court",
      "escalator",
      "lobby",
    ]);
    expect(result.route[0].instruction).toBe(
      "Return towards Escalator along the route from Food Court",
    );
  });

  it("rejects missing fields and invalid locations", () => {
    expect(() =>
      findRoute({ from: "gate-1", to: undefined, stepFreeOnly: true }),
    ).toThrow(RouteError);

    expect(() =>
      findRoute({ from: "unknown", to: "food-court", stepFreeOnly: true }),
    ).toThrow("invalid");
  });

  it("rejects the same start and destination", () => {
    expect(() =>
      findRoute({ from: "gate-1", to: "gate-1", stepFreeOnly: false }),
    ).toThrow("must be different");
  });

  it("returns an unreachable route error when applicable", () => {
    const graph = {
      nodes: [
        { id: "a", name: "A" },
        { id: "b", name: "B" },
        { id: "c", name: "C" },
      ],
      edges: [
        { from: "a", to: "b", distance: 10, stepFree: true, instruction: "Walk to B" },
      ],
    };

    expect(() =>
      findRoute({ from: "a", to: "c", stepFreeOnly: false }, graph),
    ).toThrowError(
      expect.objectContaining({
        status: 404,
        code: "ROUTE_UNREACHABLE",
        message: "No route is available between these locations.",
      }),
    );
  });
});

import { describe, expect, it } from "vitest";
import { POST } from "./route";

function postJson(body: unknown) {
  return POST(
    new Request("http://localhost/api/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

describe("POST /api/routes", () => {
  it("returns a clear 400 error for malformed JSON", async () => {
    const request = new Request("http://localhost/api/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: {
        code: "INVALID_INPUT",
        message: "Request body must be valid JSON.",
      },
    });
  });

  it("returns a clear 400 error when required fields are missing", async () => {
    const response = await postJson({ from: "gate-1", to: "food-court" });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: {
        code: "INVALID_INPUT",
        message:
          '"from" and "to" must be strings, and "stepFreeOnly" must be a boolean.',
      },
    });
  });

  it("returns a clear 400 error for an invalid location", async () => {
    const response = await postJson({
      from: "not-a-location",
      to: "food-court",
      stepFreeOnly: false,
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: {
        code: "INVALID_LOCATION",
        message: "The requested start or destination location is invalid.",
      },
    });
  });

  it("returns a clear 400 error when the start and destination are the same", async () => {
    const response = await postJson({
      from: "gate-1",
      to: "gate-1",
      stepFreeOnly: false,
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: {
        code: "SAME_LOCATION",
        message: "Starting point and destination must be different.",
      },
    });
  });
});

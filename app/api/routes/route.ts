import { NextResponse } from "next/server";
import { findRoute, RouteError } from "../../../lib/routes";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_INPUT", message: "Request body must be valid JSON." } },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: { code: "INVALID_INPUT", message: "Request body must be a JSON object." } },
      { status: 400 },
    );
  }

  try {
    const result = findRoute(body as { from: unknown; to: unknown; stepFreeOnly: unknown });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof RouteError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message } },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Unable to calculate a route." } },
      { status: 500 },
    );
  }
}

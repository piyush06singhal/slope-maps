# Indoor Route Finder

A small mobile-friendly Next.js and TypeScript app for finding routes in the supplied
building graph.

## Setup

Requirements: Node.js 22.12.x, 24.x, or 26 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Run automated tests:

```bash
npm test
```

The automated tests cover shortest-route selection, step-free filtering, reverse
instructions, missing fields, invalid locations, identical start/destination,
unreachable routes, and malformed JSON at the API endpoint. The supplied graph is
connected, so the unreachable-route case uses a small disconnected test graph.

Create a production build:

```bash
npm run build
npm start
```

## Deploy to Vercel

The app uses Next.js and does not need a custom Vercel configuration or environment
variables.

1. Sign in to Vercel and choose **Add New → Project**.
2. Import `piyush06singhal/slope-maps` from GitHub.
3. Keep the detected Next.js framework and default build and output settings.
4. Deploy the project.

Vercel builds the app with `npm run build`. After deployment, the page and
`POST /api/routes` endpoint are available from the same deployment URL.

## API

`POST /api/routes`

Example:

```bash
curl -X POST http://localhost:3000/api/routes \
  -H "Content-Type: application/json" \
  -d '{"from":"gate-1","to":"food-court","stepFreeOnly":true}'
```

Response:

```json
{
  "route": [
    {
      "from": "gate-1",
      "to": "lobby",
      "instruction": "Walk straight to the Main Lobby",
      "distance": 40,
      "stepFree": true
    },
    {
      "from": "lobby",
      "to": "lift",
      "instruction": "Walk past the shops to the Lift",
      "distance": 55,
      "stepFree": true
    },
    {
      "from": "lift",
      "to": "food-court",
      "instruction": "Take the lift up, then walk to the Food Court",
      "distance": 30,
      "stepFree": true
    }
  ],
  "totalDistanceMetres": 125,
  "estimatedWalkingTimeSeconds": 105
}
```

Each route step contains its start and end node IDs, readable instruction, distance in
metres, and whether that edge is step-free. The response totals are in metres and
seconds.

Errors use this shape:

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Request body must be valid JSON."
  }
}
```

The API returns `400` for malformed JSON, missing or incorrectly typed fields, invalid
locations, and identical start/destination locations. It returns `404` when no route
exists under the selected restrictions.

## Design decisions

- Dijkstra's algorithm finds the shortest route by edge distance.
- Graph edges are bidirectional. Forward travel uses the supplied instruction.
  Reverse travel uses an explicit "Return towards ..." instruction naming the
  destination of the original edge.
- Walking time uses `1.2 metres/second` and rounds up to the next whole second.
- The graph and route calculations are kept in TypeScript modules with no database or
  external service.
- The API returns route steps, metres, and seconds in one response.

## Known limitations

- This is based on the supplied static sample graph only.
- The page and API have no authentication or persistent data.
- There is no visual map or turn geometry; instructions are text-based.

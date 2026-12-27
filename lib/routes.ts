import { edges as defaultEdges, nodes as defaultNodes, type Edge, type Node } from "./building";

export type RouteStep = {
  from: string;
  to: string;
  instruction: string;
  distance: number;
  stepFree: boolean;
};

export type RouteResult = {
  route: RouteStep[];
  totalDistanceMetres: number;
  estimatedWalkingTimeSeconds: number;
};

export class RouteError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type RouteRequest = {
  from: unknown;
  to: unknown;
  stepFreeOnly: unknown;
};

function getNodeName(nodes: Node[], id: string): string {
  return nodes.find((node) => node.id === id)?.name ?? id;
}

function reverseInstruction(nodes: Node[], edge: Edge): string {
  return `Return towards ${getNodeName(nodes, edge.from)} along the route from ${getNodeName(nodes, edge.to)}`;
}

export function findRoute(
  input: RouteRequest,
  graph: { nodes: Node[]; edges: Edge[] } = {
    nodes: defaultNodes,
    edges: defaultEdges,
  },
): RouteResult {
  if (
    typeof input.from !== "string" ||
    typeof input.to !== "string" ||
    typeof input.stepFreeOnly !== "boolean"
  ) {
    throw new RouteError(
      400,
      "INVALID_INPUT",
      '"from" and "to" must be strings, and "stepFreeOnly" must be a boolean.',
    );
  }

  const from = input.from.trim();
  const to = input.to.trim();
  const knownIds = new Set(graph.nodes.map((node) => node.id));

  if (!knownIds.has(from) || !knownIds.has(to)) {
    throw new RouteError(400, "INVALID_LOCATION", "The requested start or destination location is invalid.");
  }
  if (from === to) {
    throw new RouteError(400, "SAME_LOCATION", "Starting point and destination must be different.");
  }

  const adjacency = new Map<string, Array<{ edge: Edge; neighbor: string }>>();
  for (const node of graph.nodes) adjacency.set(node.id, []);

  for (const edge of graph.edges) {
    if (!input.stepFreeOnly || edge.stepFree) {
      adjacency.get(edge.from)?.push({ edge, neighbor: edge.to });
      adjacency.get(edge.to)?.push({ edge, neighbor: edge.from });
    }
  }

  const distances = new Map<string, number>();
  const previous = new Map<string, { nodeId: string; edge: Edge }>();
  const unvisited = new Set(graph.nodes.map((node) => node.id));
  distances.set(from, 0);

  while (unvisited.size > 0) {
    let current: string | undefined;
    let currentDistance = Infinity;

    for (const nodeId of unvisited) {
      const distance = distances.get(nodeId) ?? Infinity;
      if (distance < currentDistance) {
        current = nodeId;
        currentDistance = distance;
      }
    }

    if (!current || currentDistance === Infinity) break;
    unvisited.delete(current);
    if (current === to) break;

    for (const { edge, neighbor } of adjacency.get(current) ?? []) {
      if (!unvisited.has(neighbor)) continue;
      const candidate = currentDistance + edge.distance;
      if (candidate < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, candidate);
        previous.set(neighbor, { nodeId: current, edge });
      }
    }
  }

  if (!distances.has(to)) {
    throw new RouteError(404, "ROUTE_UNREACHABLE", "No route is available between these locations.");
  }

  const routeNodes: string[] = [to];
  let cursor = to;
  while (cursor !== from) {
    const step = previous.get(cursor);
    if (!step) break;
    cursor = step.nodeId;
    routeNodes.unshift(cursor);
  }

  const route: RouteStep[] = [];
  for (let index = 0; index < routeNodes.length - 1; index += 1) {
    const routeFrom = routeNodes[index];
    const routeTo = routeNodes[index + 1];
    const edge = graph.edges.find(
      (item) =>
        (item.from === routeFrom && item.to === routeTo) ||
        (item.to === routeFrom && item.from === routeTo),
    );
    if (!edge) continue;

    route.push({
      from: routeFrom,
      to: routeTo,
      instruction:
        edge.from === routeFrom
          ? edge.instruction
          : reverseInstruction(graph.nodes, edge),
      distance: edge.distance,
      stepFree: edge.stepFree,
    });
  }

  const totalDistanceMetres = distances.get(to) ?? 0;
  return {
    route,
    totalDistanceMetres,
    estimatedWalkingTimeSeconds: Math.ceil(totalDistanceMetres / 1.2),
  };
}

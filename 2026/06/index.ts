import { Graph } from "../shared/graph.ts";
import { parseInput } from "../shared/parseInput.ts";
import { range } from "../shared/range.ts";

const input = await parseInput();

const graph = new Graph();

const nodes = input.map((line) => {
  const [name, connectionString] = line.split("-");
  const connections = connectionString.split(",");

  return { name, connections };
});

for (const node of nodes) {
  graph.addNodeEntry(node.name, node.connections);
}

graph.finalise();

// ALLOCATE INITIAL DIMENSIONS

// find a corner node (with 2 connections) to be in the top left corner
const topLeftCorner = graph
  .getAllNodes()
  .find((name) => graph.neighbours(name).length === 2)!;

const topLeftNeighbours = [...graph.neighbours(topLeftCorner)];

// storage for the grid we are constructing
const grid = [[topLeftCorner, topLeftNeighbours[0]], [topLeftNeighbours[1]]];

// list of nodes we have already visited - this is needed to stop us re-adding nodes we've already visited
const coveredNodes = new Set([topLeftCorner, ...topLeftNeighbours]);

// we will sweep a series of diagonal lines across the grid from top left to bottom right
// store the current diagonal frontier in 'frontier'
let frontier = topLeftNeighbours;

function findNodeInGrid(node: string) {
  for (const y of range(grid.length)) {
    const x = grid[y].findIndex((v) => v === node);

    // if not found, x = -1
    if (x >= 0) return { x, y };
  }
  throw new Error(`Failed to find ${node} in grid!`);
}

// while there are more nodes to explore on the frontier, keep moving across the grid
while (frontier.length > 0) {
  const nextFrontier: string[] = [];
  let currentGridCoord: { x: number; y: number } | null = null;

  for (const frontierIndex of range(frontier.length)) {
    const lastNode = frontier[frontierIndex - 1];
    const currentNode = frontier[frontierIndex];
    const nextNode = frontier[frontierIndex + 1];

    currentGridCoord = currentGridCoord
      ? { x: currentGridCoord.x - 1, y: currentGridCoord.y + 1 }
      : findNodeInGrid(currentNode);

    const lastNodeNeighbours = lastNode ? graph.neighbours(lastNode) : [];
    const nodeNeighbours = graph
      .neighbours(currentNode)
      .filter((node) => !coveredNodes.has(node));
    const nextNodeNeighbours = nextNode ? graph.neighbours(nextNode) : [];

    const rightwardsNodes = nodeNeighbours.filter(
      (v) =>
        // need to check both next node and last node neighbours as:
        // only next node would go wrong at the left edge (no next node so both neighbours would appear to be rightwards)
        // only last node would go wrong at the top edge (no last node so both neighbours would appear to be rightwards)
        (nextNode && !nextNodeNeighbours.includes(v)) ||
        (lastNode && lastNodeNeighbours.includes(v)),
    );

    // add the rightwards node to grid, frontier and coveredNodes
    if (rightwardsNodes.length > 1) {
      throw new Error(
        `Too many rightwards nodes on node ${currentNode}: ${JSON.stringify(rightwardsNodes)}`,
      );
    } else if (rightwardsNodes.length === 1) {
      const [rightwardsNode] = rightwardsNodes;
      ``;
      grid[currentGridCoord.y].push(rightwardsNode);
      coveredNodes.add(rightwardsNode);
      nextFrontier.push(rightwardsNode);
    }

    // if there is no next node, check for downwards nodes and add if there is one -
    // this accounts for being on the left edge where the node otherwise wouldn't be added
    if (!nextNode) {
      const downwardsNodes = nodeNeighbours.filter(
        (v) => !lastNodeNeighbours.includes(v),
      );

      if (downwardsNodes.length > 1) {
        throw new Error(`Too many downwards nodes`);
      } else if (downwardsNodes.length === 1) {
        const [downwardsNode] = downwardsNodes;

        grid.push([downwardsNode]);
        coveredNodes.add(downwardsNode);
        nextFrontier.push(downwardsNode);
      }
    }
  }

  frontier = nextFrontier;
}

const middleNode = grid[(grid.length - 1) / 2][(grid[0].length - 1) / 2];

console.log(middleNode);

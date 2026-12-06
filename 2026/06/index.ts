import { assert } from "node:console";
import { Graph } from "../shared/graph.ts";
import { parseInput } from "../shared/parseInput.ts";
import { range } from "../shared/range.ts";

const input = await parseInput();

const PART_2_OUTPUT_LIGHT_ID = "2026";
const PART_2_DESIRED_COORDS_FILE = "inputDesiredCoords";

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
let grid = [[topLeftCorner, topLeftNeighbours[0]], [topLeftNeighbours[1]]];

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

      // add to the end of the current row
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

        // add new row with the new node in it
        grid.push([downwardsNode]);
        coveredNodes.add(downwardsNode);
        nextFrontier.push(downwardsNode);
      }
    }
  }

  frontier = nextFrontier;
}

const middleNode = grid[(grid.length - 1) / 2][(grid[0].length - 1) / 2];

console.log(`PART 1: ${middleNode}`);

// ============================

// need to find a matrix that correctly transforms the grid
//
// transform .  original  =    desired
//
// ( a   b ) . (x1 x2 x3) = (x1d x2d x3d)
// ( c   d )   (y1 y2 y3)   (y1d y2d y3d)
//
// for each light, the desired co-ordinates are therefore:
//
// xd = a . x + b . y
// yd = c . x + d . y
//
// we know the desired and original x and y values,
// so we need to rearrange to get a, b, c and d
//
// we end up with 2 sets of 3 simultaneous equations for the 3 lights:
//
// x1d = a . x1 + b . y1
// x2d = a . x2 + b . y2
// x3d = a . x3 + b . y3
//
// y1d = c . x1 + d . y1
// y2d = c . x2 + d . y2
// y3d = c . x3 + d . y3
//
// however, solving simultaneous equations programmatically seems to be
// hard and I don't want to import a module to do it for me :/
//
// there aren't that many combinations of transformations so maybe
// I'll try and just brute force them instead

type CoordSet = [string, { x: number; y: number }][];

const desiredCoords: CoordSet = (
  await parseInput(PART_2_DESIRED_COORDS_FILE)
).map((entry) => {
  const [id, coordsString] = entry.split(":");

  const [x, y] = coordsString.split(",").map((v) => parseInt(v, 10));

  return [id, { x, y }];
});

const startingCoords: CoordSet = desiredCoords.map(([id]) => [
  id,
  findNodeInGrid(id),
]);

let translations: {
  before?: { x: number; y: number };
  after?: { x: number; y: number };
} = {};

// recentre both coord spaces on light ID 1
const [startingCoordsRecentred, desiredCoordsRecentred] = [
  startingCoords,
  desiredCoords,
].map<CoordSet>((coordSet, index) => {
  const coord1 = coordSet.find(([id]) => id === "1")![1];

  translations[index === 0 ? "before" : "after"] = {
    // we will need to move light 1 from (0,0) to the desired coord at the end,
    // so don't invert the desired coords
    x: coord1.x * (index === 0 ? -1 : 1),
    y: coord1.y * (index === 0 ? -1 : 1),
  };

  return coordSet.map(([id, coords]) => [
    id,
    { x: coords.x - coord1.x, y: coords.y - coord1.y },
  ]);
});

assert(translations.before && translations.after);

let transform: {
  beforeTranslation: { x: number; y: number };
  xFlipMultiplier?: number;
  rotationCount?: number;
  afterTranslation: { x: number; y: number };
} = {
  beforeTranslation: translations.before!,
  afterTranslation: translations.after!,
};

function correctMinusZero(v: number) {
  if (v === -0) return 0;
  return v;
}

// try with and without flipping the x axis
for (const xFlipMultiplier of [1, -1]) {
  let transformedCoords: CoordSet = startingCoordsRecentred.map(
    ([id, { x, y }]) => [id, { x: x * xFlipMultiplier, y }],
  );

  // try all possible rotations
  for (const rotationCount of [0, 1, 2, 3]) {
    if (rotationCount !== 0) {
      transformedCoords = transformedCoords.map(([id, { x, y }]) => [
        id,
        { x: y, y: -x }, // rotate 90 degrees with each iteration
      ]);
    }

    if (
      transformedCoords.every(([id, { x, y }]) => {
        const desiredCoord = desiredCoordsRecentred.find(
          ([searchId]) => searchId === id,
        )![1];

        return (
          correctMinusZero(x) === desiredCoord.x &&
          correctMinusZero(y) === desiredCoord.y
        );
      })
    ) {
      transform.xFlipMultiplier = xFlipMultiplier;
      transform.rotationCount = rotationCount;
      break;
    }
  }

  // if we found the transform, don't keep iterating
  if (transform.rotationCount !== undefined) break;
}

assert(transform.xFlipMultiplier);
assert(transform.rotationCount);

// map the grid into an array of light IDs and co-ords
let lightCoords: CoordSet = [];

for (const y of range(grid.length)) {
  for (const x of range(grid[y].length)) {
    lightCoords.push([grid[y][x], { x, y }]);
  }
}

// we only really care about light 2026 so we can filter to just that
const FILTER_TO_JUST_DESIRED_LIGHT = false;
if (FILTER_TO_JUST_DESIRED_LIGHT)
  lightCoords = lightCoords.filter(([id]) => id === PART_2_OUTPUT_LIGHT_ID);

// transformation time 🎉

// translate light 1 to (0, 0)
lightCoords = lightCoords.map(([id, lightCoords]) => [
  id,
  {
    x: lightCoords.x + transform.beforeTranslation.x,
    y: lightCoords.y + transform.beforeTranslation.y,
  },
]);

// flip the x axis if necessary
lightCoords = lightCoords.map(([id, lightCoords]) => [
  id,
  { x: lightCoords.x * transform.xFlipMultiplier!, y: lightCoords.y },
]);

// rotate if necessary
lightCoords = lightCoords.map(([id, lightCoords]) => {
  let rotatedCoords = lightCoords;
  for (const _rotationCount of range(transform.rotationCount!)) {
    rotatedCoords = {
      x: rotatedCoords.y,
      y: -rotatedCoords.x,
    };
  }
  return [id, rotatedCoords];
});

// translate light 1 to its desired location
lightCoords = lightCoords.map(([id, lightCoords]) => [
  id,
  {
    x: lightCoords.x + transform.afterTranslation.x,
    y: lightCoords.y + transform.afterTranslation.y,
  },
]);

// correct any co-ords that may be left over at -0
lightCoords = lightCoords.map(([id, lightCoords]) => [
  id,
  {
    x: correctMinusZero(lightCoords.x),
    y: correctMinusZero(lightCoords.y),
  },
]);

const [_id, desiredCoord] = lightCoords.find(
  ([id]) => id === PART_2_OUTPUT_LIGHT_ID,
)!;

console.log(`PART 2: ${desiredCoord.x},${desiredCoord.y}`);

import { parseInput } from "../shared/parseInput.ts";

const input = await parseInput();

const locations = new Map<string, string>();

for (const location of input) {
  locations.set(location.split(" ")[0], location);
}

function evaluateLocation(location: string): { x: number; y: number } {
  const locationText = locations.get(location)!;

  const absolutePositionMatch = [
    ...locationText.matchAll(/^[A-Z]+ is at ([0-9]+),([0-9]+)$/g),
  ];
  if (absolutePositionMatch.length > 0) {
    const [[_match, stringX, stringY]] = absolutePositionMatch;

    const [x, y] = [stringX, stringY].map((v) => parseInt(v, 10));

    return { x, y };
  }

  const relativePositionMatch = [
    ...locationText.matchAll(
      /^[A-Z]+ is ([+-][0-9]+),([+-][0-9]+) from ([A-Z]+)$/g,
    ),
  ];
  if (relativePositionMatch.length > 0) {
    const [[_match, stringX, stringY, nextLocation]] = relativePositionMatch;
    const nextLocationCoords = evaluateLocation(nextLocation);

    const [x, y] = [stringX, stringY].map((v) => parseInt(v, 10));

    return { x: nextLocationCoords.x + x, y: nextLocationCoords.y + y };
  }

  const halfwayBetweenMatch = [
    ...locationText.matchAll(/^[A-Z]+ is between ([A-Z]+) and ([A-Z]+)$/g),
  ];
  if (halfwayBetweenMatch.length > 0) {
    const [[_match, nextLocationA, nextLocationB]] = halfwayBetweenMatch;

    const nextLocationACoords = evaluateLocation(nextLocationA);
    const nextLocationBCoords = evaluateLocation(nextLocationB);

    return {
      x: (nextLocationACoords.x + nextLocationBCoords.x) / 2,
      y: (nextLocationACoords.y + nextLocationBCoords.y) / 2,
    };
  }

  throw new Error(
    `Description for location "${location}" did not match any recognised format: ${locationText}`,
  );
}

const shovelCoords = evaluateLocation("SHOVEL");

console.log(`PART 1: ${shovelCoords.x},${shovelCoords.y}`);

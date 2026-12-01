import { readFile } from "fs/promises";

const PART = 2 as 1 | 2;

const input = String(await readFile("./input.txt"))
  .split("\n")
  .filter((v) => v !== "")
  .map((v) => parseInt(v, 10));

const counts = new Map<number, number>();

for (const id of input) {
  const currentCount = counts.get(id) ?? 0;
  counts.set(id, currentCount + 1);
}

const sortedCounts = [...counts.entries()].sort((a, b) =>
  PART === 1 ? b[1] - a[1] : a[1] - b[1],
);

console.log(sortedCounts[0][0] * sortedCounts[1][0] * sortedCounts[2][0]);

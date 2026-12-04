import { cp } from "node:fs";
import { range } from "../shared/range.ts";
import { parseInput } from "../shared/readFile.ts";

const map = await parseInput();

const PART = 2 as 1 | 2;

const rowCount = map.length;
const colCount = map[0].length;

type MemoKey = `${number}-${number}`;

let mapMemo = new Map<MemoKey, boolean>();

function isTreeAtCoords(x: number, y: number) {
  if (x > colCount - 1 || y > rowCount - 1) return false;

  const memoKey: MemoKey = `${x}-${y}`;
  if (mapMemo.has(memoKey)) {
    return mapMemo.get(memoKey);
  } else {
    const isTree = map[y][x] === "#";
    mapMemo.set(memoKey, isTree);
    return isTree;
  }
}

let squareCount = 0;

// no need to check last row / col, skip these
for (const y of range(rowCount - 1)) {
  for (const x of range(colCount - 1)) {
    const isTree = isTreeAtCoords(x, y);
    if (isTree) {
      if (PART === 1) {
        // scan rightwards for other trees
        for (const candidateX of range(x + 1, colCount).filter((candidateX) =>
          isTreeAtCoords(candidateX, y),
        )) {
          // check if there are two further trees in a square
          const squareSize = candidateX - x;
          if (
            isTreeAtCoords(x, y + squareSize) &&
            isTreeAtCoords(x + squareSize, y + squareSize)
          ) {
            squareCount += 1;
          }
        }
      } else {
        // comments below assume a diagonal square but the solution works for straight square too
        // current tree is the topmost in the diagonal case but could also be top-left for a straight square, etc

        // search the bottom-right quadrant below the current tree to find candidates for rightmost corner tree in a square
        // include the rightwards axis but exclude the downwards axis to avoid double counting
        for (const candidateY of range(y, rowCount)) {
          for (const candidateX of range(x + 1, colCount).filter((candX) =>
            isTreeAtCoords(candX, candidateY),
          )) {
            // get offset from top tree
            const dx = candidateX - x;
            const dy = candidateY - y;

            if (
              // bottom tree co-ord
              // travel left by dy, and down by dx, from the rightmost tree
              isTreeAtCoords(candidateX - dy, candidateY + dx) &&
              // left tree co-ord
              // travel left by dy, and down by dx, from the topmost tree
              isTreeAtCoords(x - dy, y + dx)
            ) {
              squareCount += 1;
            }
          }
        }
      }
    }
  }
}

console.log(`PART ${PART}: ${squareCount}`);

import { range } from "../shared/range.ts";
import { parseInput } from "../shared/readFile.ts";

const map = await parseInput();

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
      // scan rightwards for other trees
      for (const candidateX of range(x + 1, rowCount).filter((candidateX) =>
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
    }
  }
}

console.log(`PART 1: ${squareCount}`);

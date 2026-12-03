import { readFile } from "fs/promises";

const programme = String(await readFile("./input.txt")).split("\n")[0];

const sequence = "roygbv".split("");
const seqLength = sequence.length;

function getDistance(current: string, next: string): number {
  const currentPos = sequence.indexOf(current);
  const nextPos = sequence.indexOf(next);

  const diff = nextPos - currentPos;

  // robot must always move forward
  if (diff <= 0) return seqLength + diff;

  return diff;
}

let currentChar = "r";
let currentPos = 0;

for (const nextChar of programme) {
  currentPos += getDistance(currentChar, nextChar);
  currentChar = nextChar;
}

console.log(`PART 1: ${currentPos}`);

// ========

const maxDistSequence = [
  // keep r at the start; reverse the rest
  sequence[0],
  ...sequence.slice(1).reverse(),
];

// count instances of each letter in the programme
const letterCounts = programme.split("").reduce((acc, cur) => {
  const count = acc.get(cur) ?? 0;
  acc.set(cur, count + 1);
  return acc;
}, new Map<string, number>());

let totalDist = 0;
let lastChar = "r";

for (const char of maxDistSequence) {
  if (letterCounts.has(char)) {
    // one-off distance to the new letter
    totalDist += getDistance(lastChar, char);
    // distance between instances of the same letter
    totalDist += seqLength * (letterCounts.get(char)! - 1);

    lastChar = char;
  }
}

console.log(`PART 2: ${totalDist}`);

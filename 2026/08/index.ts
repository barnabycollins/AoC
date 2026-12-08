import { parseInput } from "../shared/parseInput.ts";

const input = await parseInput();

const seed = input.find((v) => v.startsWith("Seed:"))!.split(" ")[1];
const start = parseInt(
  input.find((v) => v.startsWith("Password start:"))!.split(" ")[2],
  10,
);
const length = parseInt(
  input.find((v) => v.startsWith("Password length:"))!.split(" ")[2],
  10,
);

let containingString = seed;
let iteration = 1;

while (containingString.length < start + length) {
  const addition = containingString.slice(iteration - 1, 2 * iteration - 1);

  containingString += addition.split("").reverse().join("");

  iteration++;
}

console.log(`PART 1: ${containingString.slice(start - 1, start + length - 1)}`);

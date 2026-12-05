import { parseInput } from "../shared/parseInput.ts";
import { resolveButtonWithName } from "./buttons.ts";

const PART = 1 as 1 | 2;

const inputString = (await parseInput("input"))[0];

const availableButtons = inputString.split(" ").map(resolveButtonWithName);

const reachableNumbers = new Set<string>();

function tryButtons(input: string, depth: number) {
  for (const button of availableButtons) {
    const result = button(input);

    // for part 2, do not proceed if result has more than 4 digits
    if (PART === 1 || result.length <= 4) {
      const isNewResult = !reachableNumbers.has(result);

      // if part 1, limit at 3 recursions deep
      // if part 2, stop when we've already discovered this result
      // if the result is already discovered, we will also have already explored all branches below it
      const recurse = PART === 1 ? depth < 3 : isNewResult;

      reachableNumbers.add(result);

      if (recurse) {
        tryButtons(result, depth + 1);
      }
    }
  }
}

const startValue = "0";

reachableNumbers.add(startValue);

tryButtons(startValue, 1);

const totalOfReachableNumbers = reachableNumbers
  .values()
  .reduce((acc, cur) => acc + parseInt(cur), 0);

console.log(`PART ${PART}: ${totalOfReachableNumbers}`);

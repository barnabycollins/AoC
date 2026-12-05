import { parseInput } from "../shared/parseInput.ts";
import { resolveButtonWithName } from "./buttons.ts";

const inputString = (await parseInput())[0];

const availableButtons = inputString.split(" ").map(resolveButtonWithName);

const reachableNumbers = new Set<string>();

const startValue = "0";

reachableNumbers.add(startValue);

for (const firstButton of availableButtons) {
  const firstButtonResult = firstButton(startValue);
  reachableNumbers.add(firstButtonResult);

  for (const secondButton of availableButtons) {
    const secondButtonResult = secondButton(firstButtonResult);
    reachableNumbers.add(secondButtonResult);

    for (const thirdButton of availableButtons) {
      const thirdButtonResult = thirdButton(secondButtonResult);
      reachableNumbers.add(thirdButtonResult);
    }
  }
}

const totalOfReachableNumbers = reachableNumbers
  .values()
  .reduce((acc, cur) => acc + parseInt(cur), 0);

console.log(`PART 1: ${totalOfReachableNumbers}`);

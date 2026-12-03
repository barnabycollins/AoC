import { readFile } from "node:fs/promises";

export async function parseInput(fileName = "input.txt") {
  return String(await readFile(`./${fileName}`))
    .split("\n")
    .filter((v) => v !== "");
}

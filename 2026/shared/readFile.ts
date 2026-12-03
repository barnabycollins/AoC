import { readFile } from "node:fs/promises";

export async function parseInput(fileName = "input") {
  return String(await readFile(`./${fileName}.txt`))
    .split("\n")
    .filter((v) => v !== "");
}

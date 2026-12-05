import { parseInput } from "../shared/parseInput.ts";
import { range } from "../shared/range.ts";

let barcodes = await parseInput();

const PART = 2 as 1 | 2;

// if part 2, merge all lines into a single line instead
if (PART === 2) barcodes = [barcodes.reduce((acc, cur) => acc + cur, "")];

let totalInstructions = 0;

for (const barcode of barcodes) {
  // pull out any characters that are not question marks and store them in an array alongside their position in the barcode
  const nonQuestionMarks = [...barcode].reduce<{ pos: number; char: string }[]>(
    (acc, cur, index) =>
      cur === "?" ? acc : [...acc, { pos: index, char: cur }],
    [],
  );

  // attempt to fit sequence lengths up to the length of the barcode (which should always fit)
  for (const sequenceLength of range(1, barcode.length + 1)) {
    const sequencePositionMap = new Map<number, string>();

    // assume sequence fits until we find out otherwise
    let sequenceFits = true;

    for (const charEntry of nonQuestionMarks) {
      // for each character in nonQuestionMarks, identify the position it would occupy in a repeating sequence of length sequenceLength
      const positionInRepeatingSequence = charEntry.pos % sequenceLength;

      // check for an entry that already needs to occupy that position in the repeating sequence
      const mapEntry = sequencePositionMap.get(positionInRepeatingSequence);

      // if a character already needs to occupy that position and doesn't match the character we're trying to add, we know the sequence length won't work
      if (mapEntry && mapEntry !== charEntry.char) {
        sequenceFits = false; // store that the sequence doesn't fit
        break; // stop enumerating characters at this sequence length - we know it won't work
      } else {
        // either no other character already needs to occupy that position, or the character already there matches -
        // store it in sequencePositionMap and check the next character
        sequencePositionMap.set(positionInRepeatingSequence, charEntry.char);
      }
    }

    // if we completed the for loop without sequenceFits set to false, we know a sequence will fit :)
    if (sequenceFits) {
      totalInstructions += sequenceLength;
      break; // stop enumerating sequence lengths and move onto the next barcode
    }
  }
}

console.log(`PART ${PART}: ${totalInstructions}`);

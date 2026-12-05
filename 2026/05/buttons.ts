/**
 * Turn a single given button string into a function that acts on the value accumulated on the display when that button is pressed
 */
export function resolveButton(buttonStringWithBrackets: string) {
  // strip brackets
  if (!/^\[.+\]$/.test(buttonStringWithBrackets)) {
    throw new Error(`Invalid button string: no brackets`);
  }

  const buttonString = buttonStringWithBrackets.slice(
    1,
    buttonStringWithBrackets.length - 1,
  );

  if (/^[0-9]+$/.test(buttonString)) {
    // [A]
    return function append(acc: string) {
      if (acc === "0") return buttonString;
      return `${acc}${buttonString}`;
    };
  } else if (/^\*[0-9]+$/.test(buttonString)) {
    // [*A]
    const multiplier = parseInt(buttonString.slice(1));

    return function multiply(acc: string) {
      return String(parseInt(acc) * multiplier);
    };
  } else if (/^\/[0-9]+$/.test(buttonString)) {
    // [/A]
    const divisor = parseInt(buttonString.slice(1));

    return function divide(acc: string) {
      return String(Math.floor(parseInt(acc) / divisor));
    };
  } else if (/^[0-9]+->[0-9+]$/.test(buttonString)) {
    // [A->B]
    const [[_match, from, to]] = buttonString.matchAll(/^([0-9]+)->([0-9]+)$/g);

    return function replaceDigits(acc: string) {
      return acc.replaceAll(from, to);
    };
  } else if (buttonString === "oct") {
    // [oct]
    return function toOctal(acc: string) {
      return parseInt(acc).toString(8);
    };
  } else if (buttonString === "bksp") {
    // [bksp]
    return function backspace(acc: string) {
      if (acc.length <= 1) return "0";
      return acc.slice(0, acc.length - 1);
    };
  }

  throw new Error(`Unexpected button string: "${buttonString}"`);
}

export function resolveButtonWithName(buttonString: string) {
  return Object.assign(resolveButton(buttonString), { buttonString });
}

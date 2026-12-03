export function range(end: number): number[];
export function range(start: number, end: number): number[];
export function range(p1: number, p2?: number): number[] {
  if (p2 === undefined) {
    return [...Array(p1).keys()];
  } else {
    return [
      ...Array(p2 - p1)
        .keys()
        .map((v) => v + p1),
    ];
  }
}

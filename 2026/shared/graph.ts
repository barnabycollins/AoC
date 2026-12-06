import { threadCpuUsage } from "node:process";

export class Graph {
  private graphDict: { [node: string]: Set<string> } = {};
  private arrayGraphDict: { [node: string]: string[] } | null = null;

  addNodeEntry(name: string, adjacentNodes: string[], bidirectional = true) {
    if (!this.graphDict[name]) {
      this.graphDict[name] = new Set();
    }

    const alreadyKnown = adjacentNodes.every((node) =>
      this.graphDict[name]?.has(node),
    );

    if (!alreadyKnown) {
      adjacentNodes.forEach((adjNode) => {
        this.graphDict[name].add(adjNode);
      });
    }

    // add backwards links if necessary
    if (bidirectional && !alreadyKnown) {
      for (const adjNode of adjacentNodes) {
        this.addNodeEntry(adjNode, [name]);
      }
    }
  }

  finalise() {
    this.arrayGraphDict = {};
    for (const node of Object.keys(this.graphDict)) {
      this.arrayGraphDict[node] = [...this.graphDict[node]];
    }
  }

  checkFinalised() {
    if (!this.arrayGraphDict) throw new Error(`Graph not finalised!`);
  }

  getAllNodes() {
    this.checkFinalised();
    return Object.keys(this.arrayGraphDict!);
  }

  neighbours(name: string) {
    this.checkFinalised();
    return this.arrayGraphDict![name];
  }
}

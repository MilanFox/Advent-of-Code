import { readFileSync } from 'node:fs';

class Node {
  constructor(id) {
    this.id = id;
  }

  id;
  neighbours = [];

  get maxDepth() {
    const queue = this.neighbours.map(neighbour => [neighbour, 1]);
    const visited = new Set([this.id, ...this.neighbours.map(neighbour => neighbour.id)]);
    let maxDepth = 0;
    while (queue.length) {
      const [curNode, curDepth] = queue.shift();
      maxDepth = Math.max(maxDepth, curDepth);
      curNode.neighbours.forEach(neighbour => {
        if (visited.has(neighbour.id)) return;
        visited.add(neighbour.id);
        queue.push([neighbour, curDepth + 1]);
      });
    }
    return maxDepth;
  }
}

class Graph {
  constructor(data) {
    const ids = new Set([...data.matchAll(/[0-9]+/g)].map(([num]) => num));
    ids.forEach(id => this.nodes[id] = new Node(id));

    const connections = data.split('\n').map(line => line.split('-').map(block => block.split(',')));
    connections.forEach(([id, neighbours]) => {
      this.nodes[id].neighbours.push(...neighbours.map(n => this.nodes[n]));
      neighbours.forEach(neighbour => this.nodes[neighbour].neighbours.push(this.nodes[id[0]]));
    });
  }

  nodes = {};

  findCenter() {
    const center = Object.values(this.nodes).reduce((acc, cur) => {
      const curDepth = cur.maxDepth;
      if (curDepth < acc.depth) {
        acc.depth = curDepth;
        acc.node = cur;
      }
      return acc;
    }, { node: undefined, depth: Infinity });

    return center.node.id;
  }
}

const graph = new Graph(readFileSync('input.txt', 'utf-8').trim());

console.log(`Part 1: ${graph.findCenter()}`);


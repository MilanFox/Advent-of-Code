import { readFileSync } from 'node:fs';

class Node {
  constructor(id) {
    this.id = id;
  }

  id;
  neighbours = [];

  get maxDepth() {
    const queue = [[this, 0]];
    const visited = new Set([this.id]);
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

  getDistanceTo(targetID) {
    const queue = [[this, 0]];
    const visited = new Set([this.id]);
    while (queue.length) {
      const [curNode, curDepth] = queue.shift();

      if (curNode.id === targetID) return curDepth;

      curNode.neighbours.forEach(neighbour => {
        if (visited.has(neighbour.id)) return;
        visited.add(neighbour.id);
        queue.push([neighbour, curDepth + 1]);
      });
    }

    return null;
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

const findCoordinate = (targetID) => {
  const targetNode = graph.nodes[targetID];

  const light1 = { coordinate: [47, 30], node: graph.nodes['1'], distance: targetNode.getDistanceTo('1') };
  const light2 = { coordinate: [29, 59], node: graph.nodes['2'], distance: targetNode.getDistanceTo('2') };
  const light3 = { coordinate: [56, 35], node: graph.nodes['3'], distance: targetNode.getDistanceTo('3') };

  const possibleAnswers = new Set();

  for (let dx = 0; dx <= light1.distance; dx++) {
    const dy = light1.distance - dx;
    const [x, y] = light1.coordinate;

    const candidates = [[x + dx, y + dy], [x + dx, y - dy], [x - dx, y + dy], [x - dx, y - dy]];

    for (const candidate of candidates) {
      const distance2 = Math.abs(light2.coordinate[0] - candidate[0]) + Math.abs(light2.coordinate[1] - candidate[1]);
      const distance3 = Math.abs(light3.coordinate[0] - candidate[0]) + Math.abs(light3.coordinate[1] - candidate[1]);
      if (distance2 === light2.distance && distance3 === light3.distance) possibleAnswers.add(candidate.join(','));
    }
  }

  return [...possibleAnswers];
};

// Narrowed it down to 8 possible soultions (deduplicated to 5) and got lucky with the second option... still a very dirty solution.
// Todo: Fix (as if...)
console.log(`Part 2: One of ${findCoordinate('2026').join('  ')}`);

import { readFileSync } from 'node:fs';

const getPosHash = ([x, y]) => `${x}|${y}`;

class Section {
  constructor(map, robot) {
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];

    const queue = [robot];
    const visited = new Set();

    while (queue.length) {
      const node = queue.pop();
      const hash = getPosHash(node);

      if (visited.has(hash)) continue;
      visited.add(hash);

      const [x, y] = node;

      if (!this.nodes[hash]) this.nodes[hash] = { x, y, id: hash };
      if (map[y][x] === '@') this.start = hash;
      if (map[y][x] === 'S') this.target = hash;

      dirs.forEach(([dx, dy]) => {
        const targetX = x + dx;
        const targetY = y + dy;

        if (!this.nodes[hash].neighbours) this.nodes[hash].neighbours = [];

        if (map[targetY][targetX] !== '#') {
          queue.push([targetX, targetY]);
          this.nodes[hash].neighbours.push(getPosHash([targetX, targetY]));
        }
      });
    }
  }

  nodes = {};

  get fastestRoute() {
    const queue = [[this.start, 0]];
    const visited = new Set();

    while (queue.length) {
      const [curNode, curLength] = queue.shift();
      if (curNode === this.target) return curLength;

      if (visited.has(curNode)) continue;
      visited.add(curNode);

      for (const neighbour of this.nodes[curNode].neighbours) queue.push([neighbour, curLength + 1]);
    }
  }
}

class Region {
  constructor(data) {
    const map = data.split('\n').map(line => [...line]);
    let robots = map[1].reduce((acc, cur, x) => {
      if (cur === '@') acc.push([x, 1]);
      return acc;
    }, []);

    this.sections = robots.map(robot => new Section(map, robot));
  }

  get minimumInstructionCount() {
    return this.sections.reduce((total, section) => total + section.fastestRoute, 0);
  }
}

const inputData = readFileSync('input.txt', 'utf-8').trim().split('\n\n').map(data => new Region(data));

const checksum = inputData.reduce((total, region) => total * region.minimumInstructionCount, 1);
console.log(`Part 1: ${checksum}`);

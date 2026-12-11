import { readFileSync } from 'node:fs';

const getPosHash = ([x, y]) => `${x}|${y}`;

class PriorityQueue {
  #heap = [];

  push(obj) {
    this.#heap.push(obj);
    this.#bubbleUp();
  }

  pop() {
    if (!this.#heap.length) return null;
    const min = this.#heap[0];
    const end = this.#heap.pop();
    if (this.#heap.length > 0) {
      this.#heap[0] = end;
      this.#bubbleDown();
    }
    return min;
  }

  #bubbleUp() {
    let currentIndex = this.#heap.length - 1;
    while (currentIndex > 0) {
      const parentIndex = Math.floor((currentIndex - 1) / 2);
      if (this.#heap[currentIndex].priority >= this.#heap[parentIndex].priority) break;
      [this.#heap[currentIndex], this.#heap[parentIndex]] = [this.#heap[parentIndex], this.#heap[currentIndex]];
      currentIndex = parentIndex;
    }
  }

  #bubbleDown() {
    let currentIndex = 0;
    const heapSize = this.#heap.length;
    while (true) {
      const leftIndex = 2 * currentIndex + 1;
      const rightIndex = 2 * currentIndex + 2;
      let smallest = currentIndex;
      if (leftIndex < heapSize && this.#heap[leftIndex].priority < this.#heap[smallest].priority) smallest = leftIndex;
      if (rightIndex < heapSize && this.#heap[rightIndex].priority < this.#heap[smallest].priority) smallest = rightIndex;
      if (smallest === currentIndex) break;
      [this.#heap[currentIndex], this.#heap[smallest]] = [this.#heap[smallest], this.#heap[currentIndex]];
      currentIndex = smallest;
    }
  }
}

class Section {
  constructor(map, robot) {
    const dirs = [['north', [0, -1]], ['east', [1, 0]], ['south', [0, 1]], ['west', [-1, 0]]];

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

      dirs.forEach(([dir, [dx, dy]]) => {
        const targetX = x + dx;
        const targetY = y + dy;

        if (!this.nodes[hash].neighbours) this.nodes[hash].neighbours = { all: [] };

        if (map[targetY][targetX] !== '#') {
          queue.push([targetX, targetY]);
          const targetID = getPosHash([targetX, targetY]);
          this.nodes[hash].neighbours.all.push(targetID);
          this.nodes[hash].neighbours[dir] = targetID;
        }
      });
    }

    this.mapDepth();
  }

  nodes = {};

  get fastestRoute() {
    return this.nodes[this.start].depth;
  }

  mapDepth() {
    const queue = [[this.target, 0]];
    const visited = new Set();

    while (queue.length) {
      const [curNode, curLength] = queue.shift();
      if (visited.has(curNode)) continue;
      visited.add(curNode);
      this.nodes[curNode].depth = curLength;
      for (const neighbour of this.nodes[curNode].neighbours.all) queue.push([neighbour, curLength + 1]);
    }
  }

  getDepth(id) {
    return this.nodes[id].depth;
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

  getMinimumInstructionCount({ useBroadcast } = { useBroadcast: false }) {
    if (!useBroadcast) {
      return this.sections.reduce((total, section) => total + section.fastestRoute, 0);
    }

    const dirs = ['north', 'east', 'south', 'west'];
    const queue = new PriorityQueue();

    const getPriority = (steps, depth) => {
      const g = steps;
      const h = depth;
      return g + h;
    };

    queue.push({
      state: this.sections.map(section => section.start),
      priority: getPriority(0, Math.max(...this.sections.map(section => section.getDepth(section.start)))),
      steps: 0,
    });

    const visited = {};

    while (true) {
      const cur = queue.pop();
      if (cur === null) return null;
      const { state, steps: curSteps } = cur;

      const stateHash = state.join('');
      if (visited[stateHash] !== undefined && visited[stateHash] >= curSteps) continue;
      visited[stateHash] = curSteps;

      if (this.sections.every((section, i) => section.getDepth(state[i]) === 0)) return curSteps;

      dirs.forEach(dir => {
        const nextState = this.sections.map((section, i) => {
          const currentNode = section.nodes[state[i]];
          return currentNode.neighbours[dir] || currentNode.id;
        });

        const depth = Math.max(...this.sections.map((section, i) => section.getDepth(nextState[i])));

        queue.push({
          state: nextState,
          priority: getPriority(curSteps, depth),
          steps: curSteps + 1,
        });
      });
    }
  }
}

const inputData = readFileSync('input.txt', 'utf-8').trim().split('\n\n').map(data => new Region(data));

const checksum = inputData.reduce((total, region) => total * region.getMinimumInstructionCount(), 1);
console.log(`Part 1: ${checksum}`);

const checksum2 = inputData.reduce((total, region) => total * region.getMinimumInstructionCount({ useBroadcast: true }), 1);
console.log(`Part 2: ${checksum2}`);

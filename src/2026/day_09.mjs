import { readFileSync } from 'node:fs';

const inputData = readFileSync('input.txt', 'utf-8').trim().split('\n').map(line => [...line]);

const getPotentialInserts = (mainboard, x, y) => {
  const dirs = [[0, -1, '|F7'], [1, 0, '-7J'], [0, 1, '|LJ'], [-1, 0, '-FL']];
  const pipesByNESWMask = [[0b1010, '|'], [0b0101, '-'], [0b0110, 'F'], [0b0011, '7'], [0b1100, 'L'], [0b1001, 'J']];

  const toBitmask = (acc, bit) => (acc << 1) | bit;

  const filledNeighbours = dirs
    .map(([dx, dy]) => mainboard[y + dy]?.[x + dx] === '.' ? 0 : 1)
    .reduce(toBitmask);

  const neighboursPointingHere = dirs
    .map(([dx, dy, accepts]) => accepts.includes(mainboard[y + dy]?.[x + dx]) ? 1 : 0)
    .reduce(toBitmask);

  return pipesByNESWMask
    .filter(([mask]) => (mask & filledNeighbours) === neighboursPointingHere)
    .map(([, pipe]) => pipe);
};

const deduceObvious = (mainboard) => {
  let filledPreviously = 0;
  const tempMainboard = structuredClone(mainboard);

  while (true) {
    let fillCounter = 0;

    for (let y = 0; y < tempMainboard.length; y++) {
      for (let x = 0; x < tempMainboard[y].length; x++) {
        const cell = tempMainboard[y][x];
        if (cell !== '.') {
          fillCounter++;
          continue;
        }

        const options = getPotentialInserts(tempMainboard, x, y);
        if (options.length > 1) continue;
        tempMainboard[y][x] = options[0];
        fillCounter++;
      }
    }

    if (fillCounter <= filledPreviously) break;
    filledPreviously = fillCounter;
  }

  return tempMainboard;
};

const getPrintTime = (mainboard) => {
  const basePrintTime = { '|': 2, '-': 3, 'F': 5, '7': 7, 'L': 11, 'J': 13, '#': 0, '.': 0 };

  return mainboard.reduce((total, line, y) => {
    const linePrintTime = line.reduce((acc, cell, x) => {
      const positionFactor = 1 + (y) + (x * 1000);
      return acc + (positionFactor * basePrintTime[cell]);
    }, 0);
    return linePrintTime + total;
  }, 0);
};

const filledMainBoard = deduceObvious(inputData);
const printTime = getPrintTime(filledMainBoard);

console.log(`Part 1: ${printTime}`);

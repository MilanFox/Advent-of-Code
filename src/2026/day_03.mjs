import { readFileSync } from 'node:fs';

const inputData = readFileSync('input.txt', 'utf-8').trim().split('\n');

const countGridSquares = (data) => {
  let squares = 0;

  for (let y1 = 0; y1 < data.length; y1++) {
    for (let x1 = 0; x1 < data[0].length; x1++) {
      if (data[y1][x1] !== '#') continue;
      let y2 = y1;
      let x2 = x1;
      while (true) {
        y2++;
        x2++;
        if (data[y2]?.[x2] === undefined) break;
        if ([data[y2][x2], data[y1][x2], data[y2][x1]].some(cell => cell !== '#')) continue;
        squares++;
      }
    }
  }

  return squares;
};

console.log(`Part 1: ${countGridSquares(inputData)}`);

const countAllSquares = (data) => {
  let squares = 0;
  let trees = [];

  for (let y = 0; y < data.length; y++) {
    for (let x = 0; x < data[0].length; x++) {
      if (data[y][x] === '#') trees.push([y, x]);
    }
  }

  trees.forEach(([y1, x1], i) => {
    const subset = trees.slice(i + 1);
    subset.forEach(([y2, x2]) => {
      const dy = y2 - y1;
      const dx = x2 - x1;

      if (
        subset.some(([y, x]) => y === y1 + dx && x === x1 - dy) &&
        subset.some(([y, x]) => y === y2 + dx && x === x2 - dy)
      ) squares++;
    });

  });

  return squares;
};

console.log(`Part 2: ${countAllSquares(inputData)}`);

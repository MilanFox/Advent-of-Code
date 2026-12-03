import { readFileSync } from 'node:fs';

const inputData = readFileSync('input.txt', 'utf-8').trim().split('\n');

const countSquares = (data) => {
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

console.log(`Part 1: ${countSquares(inputData)}`);

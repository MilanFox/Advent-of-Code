import { readFileSync } from 'node:fs';

const inputData = readFileSync('input.txt', 'utf-8').trim().split('\n');

const idFrequencyMap = Object
  .entries(inputData.reduce((acc, cur) => {
    acc[cur] = (acc[cur] ?? 0) + 1;
    return acc;
  }, {}))
  .sort(([, a], [, b]) => b - a);

const checksum1 = idFrequencyMap.slice(0, 3).reduce((acc, cur) => acc * cur[0], 1);
console.log(`Part 1: ${checksum1}`);

const checksum2 = idFrequencyMap.slice(-3).reduce((acc, cur) => acc * cur[0], 1);
console.log(`Part 1: ${checksum2}`);


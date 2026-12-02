import { readFileSync } from 'node:fs';

const inputData = readFileSync('input.txt', 'utf-8').trim().split('');

const buildMap = () => {
  const colorPattern = [...'roygbv'];

  const map = {};

  for (const source of colorPattern) {
    map[source] = {};
    for (const target of colorPattern) {
      map[source][target] = (colorPattern.indexOf(target) - colorPattern.indexOf(source) + colorPattern.length) % colorPattern.length || colorPattern.length;
    }
  }

  return map;
};

const getTravelDistance = input => {
  const travelData = input.reduce((acc, cur) => {
    acc.length += weightMap[acc.char][cur];
    acc.char = cur;
    return acc;
  }, { char: 'r', length: 0 });

  return travelData.length;
};

const weightMap = buildMap();
const travelDistance = getTravelDistance(inputData);

console.log(`Part 1: ${travelDistance}`);


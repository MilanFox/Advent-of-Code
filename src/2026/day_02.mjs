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
console.log(`Part 1: ${getTravelDistance(inputData)}`);

const getAdjustedOrder = input => {
  const charset = new Set(inputData);
  let order = [];

  const charCount = input.reduce((acc, cur) => {
    acc[cur] = (acc[cur] ?? 0) + 1;
    return acc;
  }, {});

  const start = 'r';
  charset.delete(start);
  let cur = start;

  while (true) {
    if (charset.size === 0) break;
    order.push(cur);
    charset.delete(cur);
    cur = [...charset].sort((a, b) => weightMap[cur][b] - weightMap[cur][a])[0];
  }

  return order.flatMap((char => [...char.repeat(charCount[char])]));
};

const adjustedOrder = getAdjustedOrder(inputData);
console.log(`Part 2: ${getTravelDistance(adjustedOrder)}`);

import { readFileSync } from 'node:fs';

const [seed, start, length] = readFileSync('input.txt', 'utf-8')
  .trim()
  .split('\n')
  .map(line => line.split(': ').at(1))
  .map(line => Number(line) || line);

let string = seed;
let i = 1;

while (string.length < (start + length)) {
  string += string.slice(i - 1, i - 1 + i).split('').reverse().join('');
  i++;
}

const password = string.slice(start - 1, start - 1 + length);

console.log(`Part 1: ${password}`);

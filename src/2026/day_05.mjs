import { readFileSync } from 'node:fs';

class Instruction {
  constructor(instr) {
    const matcher = /^\[(?:(?<add>\d)|\*(?<mult>\d)|\/(?<div>\d)|(?<from>\d)->(?<to>\d)|(?<oct>oct)|(?<del>bksp))]$/;
    const data = matcher.exec(instr);

    if (data.groups.add) {
      this.type = 'add';
      this.value = Number(data.groups.add);
      this.exec = (num) => {
        const next = Number(`${num}` + this.value);
        if (next > 9999) return num;
        return next;
      };
      return;
    }

    if (data.groups.mult) {
      this.type = 'mult';
      this.value = Number(data.groups.mult);
      this.exec = (num) => {
        const next = Number(`${num}` * this.value);
        if (next > 9999) return num;
        return next;
      };
      return;
    }

    if (data.groups.div) {
      this.type = 'div';
      this.value = Number(data.groups.div);
      this.exec = (num) => Math.floor(Number(`${num}` / this.value));
      return;
    }

    if (data.groups.from) {
      this.type = 'from/to';
      this.value1 = Number(data.groups.from);
      this.value2 = Number(data.groups.to);
      this.exec = (num) => Number(`${num}`.replaceAll(this.value1.toString(), this.value2.toString()));
      return;
    }

    if (data.groups.oct) {
      this.type = 'oct';
      this.exec = (num) => {
        const next = Number(num.toString(8));
        if (next > 9999) return num;
        return next;
      };
      return;
    }

    if (data.groups.del) {
      this.type = 'del';
      this.exec = (num) => Number(`${num}`.slice(0, -1));
    }
  }
}

const instructions = readFileSync('input.txt', 'utf-8').trim().split(' ').map(el => new Instruction(el));

const getReachableNumbers = (n, { memoize } = { memoize: false }) => {
  let reachable = new Set([0]);
  let queue = instructions.map(instr => [instr, 0, n - 1]);
  const memo = new Set();

  while (queue.length) {
    const [fn, value, remainingPresses] = queue.pop();
    const num = fn.exec(value);

    if (memoize) {
      if (memo.has(num)) continue;
      memo.add(num);
    }

    reachable.add(num);
    if (remainingPresses) queue.push(...instructions.map((instr) => [instr, num, remainingPresses - 1]));
  }

  return [...reachable].reduce((acc, cur) => acc + cur);
};

console.log(`Part 1: ${getReachableNumbers(3)}`);
console.log(`Part 2: ${getReachableNumbers(Infinity, { memoize: true })}`);


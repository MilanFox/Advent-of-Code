import { readFileSync } from 'node:fs';

class Instruction {
  constructor(data) {
    const [code, condition] = data.slice(6).split(' if ');

    this.run = (acc) => {
      const success = eval(condition) ?? true;
      if (!success) return acc;
      return eval(code);
    };
  }
}

class Program {
  constructor(data) {
    this.code = data.trim().split('\n').map(line => new Instruction(line));
  }

  run(seed) {
    return this.code.reduce((acc, line) => line.run(acc), seed);
  }
}

const program = new Program(readFileSync('input.txt', 'utf-8'));

console.log(`Part 1: ${program.run(2026)}`);

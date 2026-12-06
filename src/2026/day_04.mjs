import { readFileSync } from 'node:fs';

const inputData = readFileSync('input.txt', 'utf-8').trim().split('\n');

const getMinimumInstructions = (barcode) => {
  const chunk = (string, length) => {
    const size = Math.ceil(string.length / length);
    const r = Array(size);
    let offset = 0;

    for (let i = 0; i < size; i++) {
      r[i] = string.substr(offset, length);
      offset += length;
    }

    return r;
  };

  const wildcard = '?';

  mainCheck: for (let size = 1; size <= barcode.length; size++) {
    const chunks = chunk(barcode, size);
    for (let i = 0; i < chunks[0].length; i++) {
      let slot = undefined;
      for (let c = 0; c < chunks.length; c++) {
        const cell = chunks[c][i];
        if (cell && cell !== wildcard && cell !== (slot ||= cell)) continue mainCheck;
      }
    }
    return size;
  }
};

const checksum = inputData.map(getMinimumInstructions).reduce((acc, cur) => acc + cur);
console.log(`Part 1: ${checksum}`);

const largeBarcode = inputData.join('');
console.log(`Part 2: ${getMinimumInstructions(largeBarcode)}`);

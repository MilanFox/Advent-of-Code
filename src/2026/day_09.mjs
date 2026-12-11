import { readFileSync, writeFileSync } from 'node:fs';

const inputData = readFileSync('input.txt', 'utf-8').trim().split('\n').map(line => [...line]);

const detectLoop = ({ map, start, expectedLoopSize }) => {
  const DIRS = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
  const OPPOSITE = { N: 'S', S: 'N', E: 'W', W: 'E' };
  const ENDS = {
    '-': ['W', 'E'],
    '|': ['N', 'S'],
    'F': ['E', 'S'],
    '7': ['W', 'S'],
    'L': ['N', 'E'],
    'J': ['N', 'W'],
  };

  const [sx, sy] = start;
  const startEnds = ENDS[map[sy]?.[sx]];
  if (!startEnds) return { isLoop: false, isExpectedSize: false };

  let [x, y] = start;
  let dir = startEnds[0];
  let loopSize = 0;

  while (true) {
    x += DIRS[dir][0];
    y += DIRS[dir][1];
    loopSize++;

    if (x === sx && y === sy) return { isLoop: true, isExpectedSize: loopSize === expectedLoopSize };

    const ends = ENDS[map[y]?.[x]];
    const cameFrom = OPPOSITE[dir];
    if (!ends || !ends.includes(cameFrom)) return { isLoop: false, isExpectedSize: false };

    dir = ends[0] === cameFrom ? ends[1] : ends[0];
  }
};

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

const deduceObvious = (mainboard, { expectedLoopSize } = {}) => {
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
        if (!options.length) throw new Error('Impossible to solve');
        if (options.length > 1) continue;
        tempMainboard[y][x] = options[0];

        if (expectedLoopSize) {
          const { isLoop, isExpectedSize } = detectLoop({ map: tempMainboard, expectedLoopSize, start: [x, y] });
          if (isLoop && !isExpectedSize) throw new Error('Closed illegal loop');
        }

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

const preFilledMainBoard = deduceObvious(inputData);
const printTime = getPrintTime(preFilledMainBoard);

console.log(`Part 1: ${printTime}`);

const fillBoard = (mainboard) => {
  const queue = [structuredClone(mainboard)];
  const expectedLoopSize = mainboard.reduce((total, line) => total + line.reduce((acc, cell) => acc + (cell !== '#'), 0), 0);

  while (queue.length) {
    const curMap = queue.pop();
    let openCell = undefined;

    openCellSearch: for (let y = 0; y < curMap.length; y++) {
      for (let x = 0; x < curMap[y].length; x++) {
        if (curMap[y][x] === '.') {
          openCell = [x, y];
          break openCellSearch;
        }
      }
    }

    const validTiles = getPotentialInserts(curMap, ...openCell);
    for (const tile of validTiles) {
      let nextMap = structuredClone(curMap);
      const [x, y] = openCell;
      nextMap[y][x] = tile;

      try {
        nextMap = deduceObvious(nextMap, { expectedLoopSize });
      } catch {
        continue;
      }

      const { isLoop, isExpectedSize } = detectLoop({ map: nextMap, start: openCell, expectedLoopSize });

      if (isLoop && isExpectedSize) return nextMap;
      if (!isLoop) queue.push(nextMap);
    }
  }
};

const finalBoard = fillBoard(preFilledMainBoard);
const finalPrintTime = getPrintTime(finalBoard);

console.log(`Part 2: ${finalPrintTime}`);

// --- --- --- --- --- DEBUG --- --- --- --- ---

const render = (mainboard, name) => {
  writeFileSync(`${name}.txt`,
    mainboard
      .map(line => line
        .join('')
        .replaceAll('.', '?')
        .replaceAll('#', '•')
        .replaceAll('-', '─')
        .replaceAll('|', '│')
        .replaceAll('F', '╭')
        .replaceAll('7', '╮')
        .replaceAll('L', '╰')
        .replaceAll('J', '╯'),
      ).join('\n')
    , { flag: 'w+' },
  );
};

render(preFilledMainBoard, 'visualization');
render(finalBoard, 'visualization2');

import { readFileSync } from 'node:fs';

const referenceType = {
  ABSOLUTE: 'absolute',
  OFFSET: 'offset',
  BETWEEN: 'between',
};

const field = {
  ID: 'id',
  COORD: 'coord',
  OFFSET: 'offset',
  REF: 'ref',
  REF1: 'ref1',
  REF2: 'ref2',
  HANDELED: 'handeled',
};

const patterns = {
  [referenceType.ABSOLUTE]: new RegExp(String.raw`^(?<${field.ID}>\S+) is at (?<${field.COORD}>.+)$`),
  [referenceType.OFFSET]: new RegExp(String.raw`^(?<${field.ID}>\S+) is (?<${field.OFFSET}>.+?) from (?<${field.REF}>\S+)$`),
  [referenceType.BETWEEN]: new RegExp(String.raw`^(?<${field.ID}>\S+) is between (?<${field.REF1}>\S+) and (?<${field.REF2}>\S+)$`),
};

const inputData = readFileSync('input.txt', 'utf-8').trim().split('\n').map(line => {
  for (const [type, pattern] of Object.entries(patterns)) {
    const match = line.match(pattern);

    if (!match) continue;

    if (match.groups[field.COORD]) return {
      type, ...match.groups,
      [field.COORD]: match.groups[field.COORD].split(',').map(Number),
    };

    if (match.groups[field.OFFSET]) return {
      type, ...match.groups,
      [field.OFFSET]: match.groups[field.OFFSET].split(',').map(Number),
    };

    return { type, ...match.groups };
  }
});

const pointsOfInterest = {};

inputData.forEach(info => {
  [field.ID, field.REF, field.REF1, field.REF2].forEach(identifier => {
    if (info[identifier]) pointsOfInterest[info[identifier]] = {};
  });
});

const find = (targetId) => {
  while (true) {
    if (pointsOfInterest[targetId].x) return pointsOfInterest[targetId];

    for (const info of inputData) {
      if (info[field.HANDELED] === true) continue;

      if (info.type === referenceType.ABSOLUTE) {
        const [x, y] = info[field.COORD];
        pointsOfInterest[info.id].x = x;
        pointsOfInterest[info.id].y = y;
        info[field.HANDELED] = true;
        continue;
      }

      if (info.type === referenceType.OFFSET) {
        if (!pointsOfInterest[info.ref].x) continue;
        const [x, y] = info[field.OFFSET];
        pointsOfInterest[info.id].x = pointsOfInterest[info.ref].x + x;
        pointsOfInterest[info.id].y = pointsOfInterest[info.ref].y + y;
        info[field.HANDELED] = true;
        continue;
      }

      if (info.type === referenceType.BETWEEN) {
        const ref1 = pointsOfInterest[info.ref1];
        const ref2 = pointsOfInterest[info.ref2];
        if (!ref1.x || !ref2.x) continue;
        pointsOfInterest[info.id].x = (ref1.x + ref2.x) / 2;
        pointsOfInterest[info.id].y = (ref1.y + ref2.y) / 2;
        info[field.HANDELED] = true;
      }
    }
  }
};

const shovel = find('SHOVEL');
console.log(`Part 1: ${shovel.x},${shovel.y}`);

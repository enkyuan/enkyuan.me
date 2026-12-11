// Records seeded self-play games from the web app's engine (src/lib) into tests/parity.json.
// The Python engine's test (python/tests/test_parity.py) replays the same seeds and must match
// move for move; tests/parity.test.ts checks the TypeScript still produces this file.
// Run `bun run parity` after an intended change to the rules or the player, in both languages.
import { writeFileSync } from 'node:fs';
import { recordGames } from '../tests/helpers/parity.ts';

const OUT = new URL('../tests/parity.json', import.meta.url);
writeFileSync(OUT, `${JSON.stringify(recordGames(), null, 2)}\n`);
console.log('Wrote tests/parity.json.');

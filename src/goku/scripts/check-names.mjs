// Fails when a file or folder name is not lowercase kebab-case of at most two words, or when a test
// lives outside tests/. The Python engine (python/) follows Python's own convention instead:
// lowercase snake_case modules, including `__init__.py`, `__main__.py` and `test_*.py`. A name is a kebab-case stem plus dot-separated suffixes: `go-board.tsx`,
// `colors.stylex.ts`. Only the stem counts toward the two words. Dotfiles (`.gitignore`) are checked
// without their leading dot. A folder's name already says where a file belongs, so the file needn't.
import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '__pycache__', '.venv', '.ruff_cache']);
/**
 * Names other tools look up exactly: agent instructions (case-sensitive lookups), the README
 * (repository hosts show it), `CNAME` (GitHub Pages reads the custom domain from it) and
 * `.python-version` (uv reads the Python version from it).
 */
const CONVENTIONAL = new Set(['AGENTS.md', 'CLAUDE.md', 'README.md', 'CNAME', '.python-version']);
const TEST_FILE = /\.test\.tsx?$/;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)?(\.[a-z0-9]+(-[a-z0-9]+)*)*$/;
const SNAKE = /^(__)?[a-z0-9]+(_[a-z0-9]+)*(__)?(\.[a-z0-9]+)*$/;

const bad = [];
const misplaced = [];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && SKIP_DIRS.has(entry.name)) continue;
    const name = entry.name.startsWith('.') ? entry.name.slice(1) : entry.name;
    const path = relative(ROOT, join(dir, entry.name));
    const pattern = path.startsWith('python/') ? SNAKE : KEBAB;
    if (!CONVENTIONAL.has(entry.name) && !pattern.test(name)) bad.push(path);
    if (TEST_FILE.test(entry.name) && !path.startsWith('tests/')) misplaced.push(path);
    if (entry.isDirectory()) walk(join(dir, entry.name));
  }
}
walk(ROOT);

if (bad.length > 0) {
  console.error(`Rename to lowercase kebab-case of at most two words (snake_case under python/):\n  ${bad.join('\n  ')}`);
}
if (misplaced.length > 0) console.error(`Move into tests/, mirroring src/:\n  ${misplaced.join('\n  ')}`);
if (bad.length > 0 || misplaced.length > 0) process.exit(1);

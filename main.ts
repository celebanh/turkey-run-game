import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// 1. Checks
const gameDir = join(root, 'game');
const screenshotsDir = join(root, 'screenshots');

if (!existsSync(join(gameDir, 'index.html')) || !lstatSync(join(gameDir, 'index.html')).isFile()) {
  throw new Error('game/index.html is missing');
}
if (!existsSync(screenshotsDir) || !lstatSync(screenshotsDir).isDirectory()) {
  throw new Error('screenshots/ directory is missing');
}

function countFiles(dir: string): number {
  let count = 0;
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isFile()) count++;
    else if (entry.isDirectory()) count += countFiles(join(dir, entry.name));
  }
  return count;
}

if (countFiles(screenshotsDir) < 3) {
  throw new Error('Fewer than 3 screenshots found');
}

// 2. Setup
mkdirSync(outDir, { recursive: true });

// 3. Copy functions
function copyRegularFiles(src: string, dest: string): number {
  let filesCopied = 0;
  mkdirSync(dest, { recursive: true });
  const entries = readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    const stat = lstatSync(srcPath);
    if (stat.isDirectory()) {
      filesCopied += copyRegularFiles(srcPath, destPath);
    } else if (stat.isFile()) {
      copyFileSync(srcPath, destPath);
      filesCopied++;
    }
  }
  return filesCopied;
}

// 4. Execution
const gameFilesCopied = copyRegularFiles(gameDir, join(outDir, 'game'));
const screenshotFilesCopied = copyRegularFiles(screenshotsDir, join(outDir, 'screenshots'));

console.log(`Copied ${gameFilesCopied} files from game/`);
console.log(`Copied ${screenshotFilesCopied} files from screenshots/`);

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(outDir, caps);
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`Dossier size is ${dossier.length} bytes`);

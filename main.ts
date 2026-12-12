import * as fs from 'node:fs';
import { resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const target = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const packageCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_bytes: 48 * 1024 * 1024,
  game_max_files: 993,
  game_path_max_bytes: 1000
};

function deliver(folder: 'game' | 'screenshots') {
  const source = resolve(import.meta.dirname, folder);
  const copy = resolve(target, folder);
  if (folder === 'screenshots') {
    const shots = fs.readdirSync(source, { withFileTypes: true }).filter(entry => !entry.name.startsWith('.'));
    if (shots.length !== 4 || !shots.every(entry => entry.isFile() && /^[0-9]{2}-[a-z-]+\.jpg$/.test(entry.name))) {
      throw new Error('Expected four numbered Sniptail browser captures.');
    }
  }
  fs.cpSync(source, copy, { recursive: true, force: true });
}

fs.mkdirSync(target, { recursive: true });
deliver('game');
deliver('screenshots');
const manifest = buildDossier(target, packageCaps);
if (manifest.length > 1572864) throw new Error('The dossier exceeds 1.5 MiB.');
fs.writeFileSync(resolve(target, 'dossier.json'), manifest);

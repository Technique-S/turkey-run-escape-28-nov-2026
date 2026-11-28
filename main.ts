// Turkey Run hand-in: copy the offline game and its four real screenshots into /output,
// build the judge's dossier with make.fun's unchanged vendored library, and read back the result.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly rather than hand in half a game: both deliverables have to exist beside this program.
if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('game/index.html is missing: nothing to hand in');
}
if (!existsSync(join(here, 'screenshots'))) {
  throw new Error('screenshots/ is missing: take renders of the game first');
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// Read-back guard: the bytes on disk must be the bytes buildDossier produced, and the
// browser entrypoint must still be present after the copy.
const onDisk = readFileSync(join(out, 'dossier.json'));
if (!onDisk.equals(Buffer.from(dossier))) throw new Error('dossier.json did not round-trip');
if (!existsSync(join(out, 'game', 'index.html'))) throw new Error('copied game is incomplete');
if (readFileSync(join(out, 'game', 'index.html'), 'utf8').indexOf('<canvas') < 0) {
  throw new Error('the game entrypoint no longer has its canvas');
}
console.log('Turkey Run handed in: ' + dossier.length + ' dossier bytes');

// Entry program for make.fun's "money contributed" bounty (Node 22, no dependencies).
// The house looks up every bounty named in BOUNTY.json in its own database and scores
// the fees paid there, so this program only hands that file to the output directory.
// Local run: MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = resolve(process.env.MAKEFUN_BOT_DIR ?? '/bot', 'BOUNTY.json');
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Returns why the gate would refuse the list, or null when its shape is acceptable.
// Only the shape is checked here: whether each bounty exists is the house's lookup.
function shapeProblem(bytes: Buffer): string | null {
  if (bytes.length > 16384) return 'file is larger than 16384 bytes';
  const doc = JSON.parse(bytes.toString('utf8'));
  if (doc.url !== undefined && doc.bounties !== undefined) return 'has both "url" and "bounties"';
  const list: unknown = doc.url !== undefined ? [doc.url] : doc.bounties;
  if (!Array.isArray(list) || list.length < 1 || list.length > 100) return 'must name 1 to 100 bounties';
  for (const item of list) {
    if (typeof item !== 'string' || item.includes('<')) return `not a bounty address: ${JSON.stringify(item)}`;
  }
  return null;
}

const raw = readFileSync(source);
const problem = shapeProblem(raw);
if (problem) {
  console.error(`BOUNTY.json: ${problem}`);
  process.exit(1);
}
mkdirSync(targetDir, { recursive: true });
writeFileSync(resolve(targetDir, 'BOUNTY.json'), raw);

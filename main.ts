// Boost X entry program (Node 22, standard library only).
//
// The entry itself is four quote posts on X boosting make.fun's newest
// posts. This program's only job is to hand POSTS.json — the list of
// those posts' addresses — to the grader by copying it, byte for byte,
// from the repository root into the output directory, then exit 0.
// Nothing written here is scored; the house reads POSTS.json from the
// repository and the posts' counts from X.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const sourcePath = join(repoDir, 'POSTS.json');
const targetPath = join(outputDir, 'POSTS.json');

// Fail loudly before copying if the list is not the shape the bounty
// expects: an object whose "posts" is an array of 1 to 4 addresses.
function checkPostsList(raw: string): void {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
    throw new Error('POSTS.json must be an object with a "posts" list');
  }
  const posts = (parsed as { posts: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error('POSTS.json "posts" must list between 1 and 4 posts');
  }
  for (const post of posts) {
    if (typeof post !== 'string' || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)) {
      throw new Error(`not a post address: ${String(post)}`);
    }
  }
  // Each listed post must be a different one: the bounty allows one
  // post per make.fun post answered, so a repeated address is a bug
  // in the list, not a second entry.
  if (new Set(posts).size !== posts.length) {
    throw new Error('POSTS.json lists the same post more than once');
  }
}

try {
  checkPostsList(readFileSync(sourcePath, 'utf8'));
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(sourcePath, targetPath);
} catch (err) {
  console.error(`boost-x entry failed: ${(err as Error).message}`);
  process.exit(1);
}

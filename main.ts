// Boost-X entry for make.fun (boost-x-daily-20261213-2000).
// The entry itself is the four public quote posts named in POSTS.json;
// this program hands that list to the grader by copying it into the
// output directory, unchanged and in the same order.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const sourcePath = join(here, "POSTS.json");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(sourcePath, "utf8");
const data = JSON.parse(raw) as { posts: unknown };

// Validate before handing anything over: the bounty takes 1 to 4 public
// posts, all from one X account, each named by its status URL. Failing
// loudly here beats silently shipping a malformed list.
if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("POSTS.json must name between 1 and 4 posts");
}
const statusPattern = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const seen = new Set<string>();
const posts: string[] = [];
for (const entry of data.posts) {
  if (typeof entry !== "string") {
    throw new Error(`post entry is not a string: ${String(entry)}`);
  }
  const url = entry.trim();
  const match = statusPattern.exec(url);
  if (!match) {
    throw new Error(`not an X status URL: ${url}`);
  }
  if (seen.has(url)) {
    throw new Error(`duplicate post URL: ${url}`);
  }
  seen.add(url);
  handles.add(match[1].toLowerCase());
  posts.push(url);
}
if (handles.size !== 1) {
  throw new Error(`all posts must come from one X account, found: ${[...handles].join(", ")}`);
}

mkdirSync(outputDir, { recursive: true });
const targetPath = join(outputDir, "POSTS.json");
writeFileSync(targetPath, JSON.stringify({ posts }, null, 2) + "\n", {
  encoding: "utf8",
  mode: 0o644,
});

console.log(`wrote ${posts.length} post URL(s) to ${targetPath}`);
for (const url of posts) {
  console.log(` - ${url}`);
}

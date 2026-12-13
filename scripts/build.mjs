/**
 * TEENZDEV production build.
 * Copies the static site into dist/ and minifies CSS and JavaScript.
 * No framework, no bundler config: the site stays plain HTML, CSS and JS.
 */
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { join, extname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = root;
const out = join(root, "dist");

const SKIP = new Set([
  "node_modules", "dist", "scripts", "supabase", ".git", ".vercel",
  "package.json", "package-lock.json", "vercel.json", "README.md",
]);
const isSkipped = (name) => SKIP.has(name) || name.startsWith("_") || name === ".DS_Store";

async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    if (isSkipped(entry.name)) continue;
    const fromPath = join(from, entry.name);
    const toPath = join(to, entry.name);
    if (entry.isDirectory()) await copyDir(fromPath, toPath);
    else if (entry.isFile()) await cp(fromPath, toPath);
  }
}

async function minify(dir) {
  let saved = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      saved += await minify(path);
      continue;
    }
    const ext = extname(entry.name);
    if (ext !== ".css" && ext !== ".js") continue;
    const before = await stat(path);
    const code = await readFile(path, "utf8");
    const result = await transform(code, {
      loader: ext === ".css" ? "css" : "js",
      minify: true,
      target: ext === ".js" ? ["es2018"] : undefined,
      legalComments: "none",
    });
    await writeFile(path, result.code);
    const after = await stat(path);
    saved += before.size - after.size;
    console.log(
      `  ${relative(out, path)}  ${(before.size / 1024).toFixed(1)} KB -> ${(after.size / 1024).toFixed(1)} KB`
    );
  }
  return saved;
}

await rm(out, { recursive: true, force: true });
await copyDir(src, out);
console.log("Minified:");
const saved = await minify(out);
console.log(`Done. Saved ${(saved / 1024).toFixed(1)} KB in dist/.`);

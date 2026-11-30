import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "output");
const target = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const bytes = statSync(target).size;
console.log(`wrote ${target} (${bytes} bytes)`);

// Read-back validation: the output must be a whole PNG within the gate.
const data = readFileSync(target);
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (data.length < 33 || !signature.every((b, i) => data[i] === b)) {
  console.error("entry.png is not a valid PNG");
  process.exit(1);
}
const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
if (bytes > 1048576 || width > 1024 || height > 1024) {
  console.error(`entry.png fails the gate: ${bytes} bytes, ${width}x${height}`);
  process.exit(1);
}
console.log(`validated: PNG ${width}x${height}, ${bytes} bytes, within the gate`);

import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const appDir = resolve(scriptDir, "..");
const distDir = resolve(appDir, "dist");
const required = [
  resolve(distDir, "index.html"),
  resolve(distDir, "legacy", "index.html"),
  resolve(distDir, "legacy", "logo-2.png"),
];

for (const file of required) {
  try {
    await access(file);
  } catch {
    throw new Error(`Build output is missing required runtime asset: ${file}`);
  }
}

const legacyHtml = await readFile(required[1], "utf8");
for (const marker of ["data-api-url=", "loginGoogleAdmin", "loginGoogleStudent", "function callBackend"]) {
  if (!legacyHtml.includes(marker)) {
    throw new Error(`Preserved legacy runtime is missing required marker: ${marker}`);
  }
}

console.log("Build verification passed: React entry and legacy SSSFN runtime assets are present.");

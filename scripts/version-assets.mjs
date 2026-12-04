// Pin local runtime resources so a new HTML page cannot reuse stale cached code.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const worldPath = resolve(root, "dist/native/world-illustrated.js");
const worldData = createHash("sha256")
  .update(readFileSync(resolve(root, "dist/native/world-art-data.js")))
  .digest("hex")
  .slice(0, 12);
writeFileSync(
  worldPath,
  readFileSync(worldPath, "utf8").replace(
    /world-art-data\.js\?v=[a-f0-9]+/,
    `world-art-data.js?v=${worldData}`,
  ),
);
for (const entry of ["dist/index.html", "dist/native/index.html"]) {
  const path = resolve(root, entry);
  const html = readFileSync(path, "utf8").replace(
    /\b(src|href)="([^"?#]+)(?:\?[^"#]*)?"/g,
    (match, attribute, source) => {
      if (!/\.(?:js|css)$/.test(source) || /^(?:https?:|\/\/)/.test(source))
        return match;
      const bytes = readFileSync(resolve(dirname(path), source));
      const version = createHash("sha256")
        .update(bytes)
        .digest("hex")
        .slice(0, 12);
      return `${attribute}="${source}?v=${version}"`;
    },
  );
  writeFileSync(path, html);
  console.log("Pinned runtime assets:", entry);
}

import { rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const isStatic = process.argv[2] === "--static";
const args = process.argv.slice(isStatic ? 3 : 2);
// Connected catalogs must be fetched afresh on each build; never reuse an old
// Next Data Cache snapshot or leave sensitive upstream payloads in build caches.
const clearCatalogCache = () =>
  rmSync(new URL("../.next/cache/fetch-cache", import.meta.url), {
    recursive: true,
    force: true,
  });
clearCatalogCache();
try {
  const build = spawnSync(
    process.execPath,
    [require.resolve("next/dist/bin/next"), "build", ...args],
    {
      env: { ...process.env, ...(isStatic ? { POODVIN_STATIC: "1" } : {}) },
      stdio: "inherit",
    },
  );
  if (build.error) throw build.error;
  process.exitCode = build.status ?? 1;
} finally {
  clearCatalogCache();
}

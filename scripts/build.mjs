import { rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { staticHeaders } from "./security-headers.mjs";

const require = createRequire(import.meta.url);
const isStatic = process.argv[2] === "--static";
const args = process.argv.slice(isStatic ? 3 : 2);
const projectDir = fileURLToPath(new URL("../", import.meta.url));
// Use Next's own environment loader so static host headers and the build use
// exactly the same profile, including .env.production.local / BuildKit secrets.
const nextRequire = createRequire(require.resolve("next/package.json"));
nextRequire("@next/env").loadEnvConfig(projectDir, false);

const env = { ...process.env, POODVIN_STATIC: isStatic ? "1" : "0" };
// Connected catalogs must be fetched afresh on each build; never reuse an old
// Next Data Cache snapshot or leave upstream responses in published artifacts.
const clearCatalogCache = () =>
  rmSync(new URL("../.next/cache/fetch-cache", import.meta.url), {
    recursive: true,
    force: true,
  });
clearCatalogCache();
if (isStatic)
  rmSync(new URL("../out", import.meta.url), { recursive: true, force: true });
try {
  const build = spawnSync(
    process.execPath,
    [require.resolve("next/dist/bin/next"), "build", ...args],
    { env, stdio: "inherit", cwd: projectDir },
  );
  if (build.error) throw build.error;
  process.exitCode = build.status ?? 1;
  if (isStatic && build.status === 0)
    writeFileSync(
      new URL("../out/_headers", import.meta.url),
      staticHeaders(env),
      "utf8",
    );
} finally {
  clearCatalogCache();
}

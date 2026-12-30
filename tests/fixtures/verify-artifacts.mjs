// Local fixture audit. Searches public client chunks, server-built route
// payloads and static output for known FAKE canaries, not actual credentials.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const profile = process.argv[2] || "node";
const roots = profile === "static" ? ["out"] : [".next/static", ".next/server"];
const key = "ck_poodvin_fixture_not_a_real_secret";
const secret = "cs_poodvin_fixture_not_a_real_secret";
const token = "poodvin_fixture_token_not_a_real_secret";
const canaries = [
  key,
  secret,
  token,
  Buffer.from(key + ":" + secret).toString("base64"),
].map((s) => Buffer.from(s));
let scanned = 0;
function scan(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) scan(path);
    else if (entry.isFile()) {
      assert(
        !entry.name.startsWith(".env"),
        "Unexpected environment file in " + path,
      );
      const content = readFileSync(path);
      assert(
        !canaries.some((canary) => content.includes(canary)),
        "Fixture credential found in " + path,
      );
      scanned++;
    }
  }
}
roots.forEach(scan);
assert(scanned > 0);
assert(
  !existsSync(".next/cache/fetch-cache"),
  "Raw catalog fetch cache was not cleared",
);
console.log("Fixture artifact scan passed:", profile, scanned, "files.");

import { expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const root = resolve("src");
function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory()
      ? files(path)
      : /\.tsx?$/.test(entry.name)
        ? [path]
        : [];
  });
}
function localImport(from: string, specifier: string) {
  const path = specifier.startsWith("@/")
    ? join(root, specifier.slice(2))
    : specifier.startsWith(".")
      ? resolve(dirname(from), specifier)
      : undefined;
  if (!path) return undefined;
  return [
    path,
    path + ".ts",
    path + ".tsx",
    join(path, "index.ts"),
    join(path, "index.tsx"),
  ].find((p) => /\.tsx?$/.test(p) && existsSync(p));
}
// Supplementary guard for the repo's literal import conventions, not a general
// parser or security proof. Next's server-only guard and build artifact tests
// independently check the actual bundle.
function dependencies(source: string) {
  const names: string[] = [];
  for (const match of source.matchAll(
    /^[ \t]*(?:import|export)[ \t]+(?:([\w\s{},*]+?)\s+from\s+)?["']([^"']+)["']/gm,
  )) {
    if (match[1]?.trim().startsWith("type ")) continue;
    names.push(match[2]);
  }
  for (const match of source.matchAll(/\bimport\(\s*["']([^"']+)["']/g))
    names.push(match[1]);
  return names;
}
it("keeps literal client import paths away from private catalog modules and server credentials", () => {
  const sources = new Map(
    files(root).map((path) => [path, readFileSync(path, "utf8")]),
  );
  const roots = [...sources]
    .filter(([, source]) => /^\s*["']use client["'];?/.test(source))
    .map(([path]) => path);
  const seen = new Set<string>();
  const violations: string[] = [];
  function visit(path: string) {
    if (seen.has(path)) return;
    seen.add(path);
    const source = sources.get(path);
    if (source === undefined) return;
    const name = relative(root, path).replaceAll("\\", "/");
    if (
      /^commerce\/(?:index\.ts|session\/gateway-config\.ts|adapters\/remote\/(?:http|rest|woocommerce|catalog)\.ts)$/.test(
        name,
      ) ||
      /\bPOODVIN_(?:WOO_KEY|WOO_SECRET|REST_TOKEN)\b/.test(source)
    )
      violations.push(name);
    for (const specifier of dependencies(source)) {
      if (specifier === "server-only")
        violations.push(name + " imports server-only");
      const dependency = localImport(path, specifier);
      if (dependency) visit(dependency);
    }
  }
  expect(roots.length).toBeGreaterThan(0);
  roots.forEach(visit);
  expect(seen).toContain(resolve(root, "commerce/session/remote-session.ts"));
  expect(violations).toEqual([]);
});

it("recognizes static, multiline, dynamic and side effect imports", () => {
  expect(
    dependencies(
      'import {\n  useStore\n} from "@/commerce/store-provider";\nimport type { Product } from "./contracts";\nimport "server-only";\nvoid import("./remote-session");\nexport {value} from "./source";',
    ),
  ).toEqual([
    "@/commerce/store-provider",
    "server-only",
    "./source",
    "./remote-session",
  ]);
});

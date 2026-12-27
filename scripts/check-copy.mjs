#!/usr/bin/env node
/**
 * The copy guard.
 *
 * The studio has one rule that is easy to break by accident: no hyphen, no em
 * dash, no en dash in anything a visitor can read. This script enforces it.
 *
 * It builds nothing. It starts the already built site (run `npm run build`
 * first), opens every route it can find, and fails if a forbidden character
 * appears in page text, in `alt`, `title`, `content`, `aria-label` or
 * `placeholder`, or in the copy held in the database.
 *
 * Technical values are exempt, as the brief says: a value that is a URL or a
 * path (`/files/january-2027.pdf`) is not editorial text and is skipped.
 *
 * Usage: node scripts/check-copy.mjs
 */

import { spawn } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const PORT = Number(process.env.COPY_CHECK_PORT ?? 4319);
const BASE = `http://127.0.0.1:${PORT}`;
const ROOT = process.cwd();
const FORBIDDEN = /[-\u2013\u2014]/;
const ATTRS = /\b(alt|title|content|aria-label|placeholder)\s*=\s*"([^"]*)"/gi;

const NAMED = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
  copy: "\u00a9",
  times: "\u00d7",
  middot: "\u00b7",
  rsquo: "\u2019",
  lsquo: "\u2018",
  ldquo: "\u201c",
  rdquo: "\u201d",
};

function decode(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (match, name) => NAMED[name.toLowerCase()] ?? match);
}

/** A browser directive such as `width=device-width, initial-scale=1` is code. */
const DIRECTIVE = /^\s*[a-z-]+\s*=\s*[^;]+(?:,\s*[a-z-]+\s*=\s*[^;]+)*\s*$/i;

/** A URL, a file path or a directive is technical, not editorial. */
function isTechnical(value) {
  if (DIRECTIVE.test(value)) return true;
  if (/^\s*(https?:|\/\/|\/|mailto:|tel:)/i.test(value)) return true;
  return /^\s*[\w.\/:%-]+\s*$/.test(value) && value.includes("/");
}

function context(value, index) {
  const from = Math.max(0, index - 28);
  const to = Math.min(value.length, index + 29);
  return `${from > 0 ? "\u2026" : ""}${value.slice(from, to)}${to < value.length ? "\u2026" : ""}`.replace(/\s+/g, " ");
}

/** Pull the readable parts out of a rendered page. */
function inspect(html) {
  const findings = [];
  const cleaned = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  for (const match of cleaned.matchAll(ATTRS)) {
    const [, name, raw] = match;
    const value = decode(raw);
    if (!value || isTechnical(value)) continue;
    const hit = value.match(FORBIDDEN);
    if (hit) findings.push({ where: name, text: context(value, hit.index) });
  }

  for (const chunk of cleaned.split(/<[^>]+>/)) {
    const text = decode(chunk).replace(/\u00a0/g, " ").trim();
    if (!text) continue;
    const hit = text.match(FORBIDDEN);
    if (hit) findings.push({ where: "text", text: context(text, hit.index) });
  }

  return findings;
}

/** Every page the app declares, with dynamic segments left as patterns. */
async function routePatterns(dir) {
  const found = [];

  async function walk(current) {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
        await walk(full);
      } else if (/^page\.tsx?$/.test(entry.name)) {
        const rel = path.relative(path.join(ROOT, "app"), current);
        const segments = rel
          .split(path.sep)
          .filter((s) => s && !s.startsWith("(") && !s.startsWith("@"));
        found.push("/" + segments.join("/"));
      }
    }
  }

  await walk(dir);
  return found.sort();
}

async function get(url) {
  const res = await fetch(url, { redirect: "manual" });
  return res;
}

async function waitForServer(timeoutMs = 90_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await get(BASE + "/");
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw new Error(`the site did not answer on ${BASE}`);
}

/** Slugs the sitemap knows about, used to fill in dynamic routes. */
async function sitemapPaths() {
  try {
    const res = await get(BASE + "/sitemap.xml");
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map(([, loc]) => loc.replace(/^https?:\/\/[^/]+/, ""))
      .filter(Boolean);
  } catch {
    return [];
  }
}

function concreteRoutes(patterns, known) {
  const routes = new Set();
  for (const pattern of patterns) {
    if (!pattern.includes("[")) {
      routes.add(pattern);
      continue;
    }
    const shape = new RegExp(
      "^" + pattern.replace(/\/\[[^\]]+\]/g, "/[^/]+").replace(/\//g, "\\/") + "$",
    );
    let matched = false;
    for (const candidate of known) {
      if (shape.test(candidate)) {
        routes.add(candidate);
        matched = true;
      }
    }
    if (!matched) {
      const sample = pattern.replace(/\[[^\]]+\]/g, "sample");
      routes.add(sample);
    }
  }
  return [...routes].sort();
}

/** The local env file, so the database check can run from a laptop too. */
async function loadLocalEnv() {
  try {
    const text = await readFile(path.join(ROOT, ".env.local"), "utf8");
    for (const line of text.split("\n")) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!match) continue;
      const [, key, raw] = match;
      if (process.env[key]) continue;
      process.env[key] = raw.replace(/^["']|["']$/g, "");
    }
  } catch {
    /* no local env file: the public pages are still checked */
  }
}

/** Copy that lives in the database, checked straight at the source. */
async function databaseFindings() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return { skipped: true, findings: [] };

  const findings = [];
  for (const table of ["images", "collections", "picks"]) {
    let res;
    try {
      res = await fetch(`${url}/rest/v1/${table}?select=*`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      });
    } catch {
      // No route to the database from this machine. Say so, do not pretend.
      return { skipped: true, unreachable: true, findings };
    }
    if (!res.ok) continue;
    const rows = await res.json();
    for (const row of rows) {
      for (const [field, value] of Object.entries(row)) {
        if (typeof value !== "string" || isTechnical(value)) continue;
        const hit = value.match(FORBIDDEN);
        if (hit) findings.push({ where: `${table}.${field}`, text: context(value, hit.index) });
      }
    }
  }
  return { skipped: false, findings };
}

async function main() {
  const server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NODE_ENV: "production" },
  });

  let log = "";
  server.stdout.on("data", (chunk) => (log += chunk));
  server.stderr.on("data", (chunk) => (log += chunk));

  const stop = () => {
    if (!server.killed) server.kill("SIGTERM");
  };
  process.on("exit", stop);

  try {
    await waitForServer();
    if (process.env.COPY_CHECK_VERBOSE) console.log("server is up");
  } catch (error) {
    stop();
    console.error(String(error.message));
    console.error(log.split("\n").slice(-12).join("\n"));
    process.exit(2);
  }

  await loadLocalEnv();

  const patterns = await routePatterns(path.join(ROOT, "app"));
  if (process.env.COPY_CHECK_VERBOSE) console.log(`routes: ${patterns.join(", ")}`);
  const known = await sitemapPaths();
  const routes = concreteRoutes(patterns, known);

  const results = [];
  let checked = 0;

  for (const route of routes) {
    if (process.env.COPY_CHECK_VERBOSE) console.log(`opening ${route}`);
    let res;
    try {
      res = await get(BASE + route);
    } catch {
      continue;
    }
    if (!res.ok) continue;
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("text/html")) continue;
    checked += 1;
    const findings = inspect(await res.text());
    if (findings.length) results.push({ route, findings });
  }

  const db = await databaseFindings();
  if (db.findings.length) results.push({ route: "database", findings: db.findings });

  stop();

  const total = results.reduce((sum, entry) => sum + entry.findings.length, 0);

  console.log(`Copy check: ${checked} pages opened, ${routes.length} routes known.`);
  console.log(
    db.skipped
      ? db.unreachable
        ? "Database copy: skipped, this machine cannot reach the database."
        : "Database copy: skipped, no Supabase key in this environment."
      : `Database copy: ${db.findings.length} hit(s).`,
  );

  if (total === 0) {
    console.log("No hyphen, em dash or en dash in the copy. The rule holds.");
    return;
  }

  console.log(`\n${total} forbidden character(s) found:\n`);
  for (const entry of results) {
    console.log(`  ${entry.route}`);
    for (const finding of entry.findings) {
      console.log(`    ${finding.where}: ${finding.text}`);
    }
  }
  console.log("\nRewrite with a comma, a full stop, a colon, parentheses or a line break.");
  process.exitCode = 1;
}

/**
 * Proof that the guard can fail. A check that always passes is not a check, so
 * `--self-test` feeds it copy that must be caught and copy that must not be.
 */
function selfTest() {
  const cases = [
    { html: "<p>please don't re-upload the files</p>", expect: 1, why: "a hyphen in prose" },
    { html: '<img alt="thirty-one ruled lines">', expect: 1, why: "a hyphen in alt text" },
    { html: "<p>drawn \u2014 by hand</p>", expect: 1, why: "an em dash" },
    { html: "<p>5 \u2013 7 pages</p>", expect: 1, why: "an en dash" },
    { html: '<a title="one-click">x</a>', expect: 1, why: "a hyphen in a title" },
    { html: '<meta name="viewport" content="width=device-width, initial-scale=1">', expect: 0, why: "a viewport directive" },
    { html: '<a href="/p/january-2027">January</a>', expect: 0, why: "a URL slug" },
    { html: '<img src="/previews/january-2027.png" alt="A calendar">', expect: 0, why: "a file path" },
    { html: "<p>31 ruled lines, three line drawings</p>", expect: 0, why: "the rewritten copy" },
    { html: "<script>var a = \"one-click\";</script><p>No shop.</p>", expect: 0, why: "code, not copy" },
  ];

  let failed = 0;
  for (const test of cases) {
    const found = inspect(test.html).length;
    const ok = found === test.expect;
    if (!ok) failed += 1;
    console.log(`${ok ? "pass" : "FAIL"}  ${test.why}: expected ${test.expect}, found ${found}`);
  }
  console.log(failed === 0 ? "\nThe guard catches what it should." : `\n${failed} self test(s) failed.`);
  process.exitCode = failed === 0 ? 0 : 1;
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  await main();
}

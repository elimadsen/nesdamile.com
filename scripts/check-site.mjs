// Runs before every deploy. Fails if anything in site/ looks private,
// or links somewhere that has not been approved below.
import { readdirSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";

const SITE = new URL("../site/", import.meta.url);

// Every host the public site may link to. Never add admin panels here.
const ALLOWED_HOSTS = new Set([
  "nesdamile.com",
  "ski.nesdamile.com",
  "ai.nesdamile.com",
  "app.plex.tv",
  "github.com",
]);
const ALLOWED_TYPES = new Set([".html", ".css", ".js", ".svg", ".txt"]);

const RULES = [
  [/\b\d{1,3}(?:\.\d{1,3}){3}\b/, "IP address"],
  [/\blocalhost\b|\.(?:local|lan|internal|ts\.net)\b/i, "internal hostname"],
  [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, "email address"],
  [/\b(?:coolify|pelican|cockpit|transmission|gluetun|pi-?hole|adguard|ollama|open ?webui|tailscale|cubecoders)\b/i, "private service name"],
  [/-----BEGIN|\bgh[pousr]_\w{20,}|\bgithub_pat_\w{20,}|\bsk-[\w-]{20,}|\bAKIA[0-9A-Z]{16}\b/, "secret or key"],
  [/\sstyle=|\son[a-z]+=|javascript:/i, "inline style or script (blocked by the page's security policy)"],
];

const problems = [];
for (const entry of readdirSync(SITE, { recursive: true, withFileTypes: true })) {
  if (entry.isDirectory()) continue;
  const path = join(entry.parentPath ?? entry.path, entry.name);
  if (!entry.isFile() || !ALLOWED_TYPES.has(extname(entry.name))) {
    problems.push(`${path}: unexpected file`);
    continue;
  }
  const text = readFileSync(path, "utf8");
  text.split("\n").forEach((line, i) => {
    const at = `${path}:${i + 1}`;
    for (const [pattern, label] of RULES) {
      if (pattern.test(line)) problems.push(`${at}: ${label}`);
    }
    for (const [, scheme, host] of line.matchAll(/(https?):\/\/([^/"'\s<>)]+)/gi)) {
      if (host === "www.w3.org") continue; // SVG namespace, never fetched
      if (scheme.toLowerCase() !== "https") problems.push(`${at}: link is not https`);
      if (!ALLOWED_HOSTS.has(host.toLowerCase())) problems.push(`${at}: host not approved: ${host}`);
    }
    for (const [host] of line.matchAll(/\b(?:[\w-]+\.)+nesdamile\.com\b/gi)) {
      if (!ALLOWED_HOSTS.has(host.toLowerCase())) problems.push(`${at}: host not approved: ${host}`);
    }
  });
  if (entry.name.endsWith(".html") && !text.includes("default-src 'none'")) {
    problems.push(`${path}: missing Content-Security-Policy`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Site check passed.");

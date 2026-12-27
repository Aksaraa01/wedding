#!/usr/bin/env node
// Aksaraa Release Gateway helper CLI for OpenCode agents.
// Team devices only need a device token (from an owner-issued enrollment code).
// No GitHub or SSH credentials are used here.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const GATEWAY_URL = (process.env.AKSARAA_GATEWAY_URL || "https://aksaraa-release-gateway.aksaraa-gateway.workers.dev").replace(/\/+$/g, "");
const CONFIG_DIR = process.env.AKSARAA_CONFIG_DIR || path.join(os.homedir(), ".config", "aksaraa");
const CONFIG_FILE = path.join(CONFIG_DIR, "release-device.json");
const ADMIN_TOKEN_FILE = path.join(CONFIG_DIR, "release-admin-token");
if (GATEWAY_URL.includes("__AKSARAA_GATEWAY_URL__")) {
  console.error("error: gateway URL is not configured in scripts/agent-release/agent.mjs");
  process.exit(1);
}

const MAX_FILES = 80;
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_TOTAL_BYTES = 6 * 1024 * 1024;

function die(msg) {
  console.error(`error: ${msg}`);
  process.exit(1);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function gatewayUrl() {
  if (!GATEWAY_URL || GATEWAY_URL.includes("__AKSARAA_GATEWAY_URL__")) {
    die("gateway URL is not configured in scripts/agent-release/agent.mjs");
  }
  return GATEWAY_URL;
}

function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
  } catch {
    return null;
  }
}

function saveConfig(cfg) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), { mode: 0o600 });
}

function requireConfig() {
  const cfg = loadConfig();
  if (!cfg?.token) die("not enrolled: run `node scripts/agent-release/agent.mjs enroll <code>` first");
  return cfg;
}

function adminToken() {
  if (process.env.AKSARAA_ADMIN_TOKEN) return process.env.AKSARAA_ADMIN_TOKEN.trim();
  const file = process.env.AKSARAA_ADMIN_TOKEN_FILE || ADMIN_TOKEN_FILE;
  try {
    const t = fs.readFileSync(file, "utf8").trim();
    if (t) return t;
  } catch {}
  die(`admin token missing (set AKSARAA_ADMIN_TOKEN or create ${file})`);
}

async function api(method, endpoint, opts = {}) {
  const base = opts.gateway || gatewayUrl();
  const token = opts.token;
  const headers = { accept: "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  let body;
  if (opts.body !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(opts.body);
  }
  let res;
  try {
    res = await fetch(`${base}${endpoint}`, { method, headers, body });
  } catch (e) {
    die(`cannot reach gateway: ${e?.message || e}`);
  }
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text.slice(0, 300) };
    }
  }
  if (!res.ok) {
    die(`${method} ${endpoint} -> ${res.status}: ${data?.error || text.slice(0, 300)}`);
  }
  return data;
}

function parseArgs(argv, valueFlags = [], boolFlags = []) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      const key = eq >= 0 ? a.slice(2, eq) : a.slice(2);
      if (valueFlags.includes(key)) {
        flags[key] = eq >= 0 ? a.slice(eq + 1) : argv[++i];
      } else if (boolFlags.includes(key)) {
        flags[key] = eq >= 0 ? a.slice(eq + 1) !== "false" : true;
      } else {
        die(`unknown flag --${key}`);
      }
    } else {
      pos.push(a);
    }
  }
  return { flags, pos };
}

function git(args, opts = {}) {
  try {
    return execFileSync("git", args, {
      encoding: opts.binary ? undefined : "utf8",
      maxBuffer: 32 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (e) {
    const stderr = e?.stderr ? e.stderr.toString().trim() : "";
    die(`git ${args.join(" ")} failed${stderr ? `: ${stderr}` : ""}`);
  }
}

async function cmdEnroll(args) {
  const { pos } = parseArgs(args, [], []);
  const code = pos[0];
  if (!code) die("usage: agent.mjs enroll <enrollment-code>");
  const data = await api("POST", "/api/enroll", { body: { code } });
  saveConfig({
    gateway: gatewayUrl(),
    token: data.token,
    deviceId: data.device.id,
    member: data.device.member,
    role: data.device.role,
    enrolledAt: new Date().toISOString(),
  });
  console.log(`Enrolled as ${data.device.member} (role: ${data.device.role}, device: ${data.device.id})`);
}

async function cmdWhoami() {
  const cfg = requireConfig();
  const data = await api("GET", "/api/me", { token: cfg.token });
  console.log(JSON.stringify(data.device, null, 2));
}

function collectChanges(base) {
  const raw = git(["diff", "--name-status", "-z", `origin/${base}...HEAD`]);
  const parts = String(raw).split("\0");
  const files = [];
  const deletions = [];
  let i = 0;
  while (i < parts.length) {
    const st = parts[i++];
    if (!st) continue;
    const code = st[0];
    if (code === "R" || code === "C") {
      const oldPath = parts[i++];
      const newPath = parts[i++];
      if (code === "R" && oldPath) deletions.push(oldPath);
      if (newPath) files.push(newPath);
    } else {
      const p = parts[i++];
      if (!p) continue;
      if (code === "D") deletions.push(p);
      else files.push(p);
    }
  }
  return { files, deletions };
}

async function cmdSubmit(args) {
  const { flags, pos } = parseArgs(args, ["title", "body", "branch", "base"], []);
  const cfg = requireConfig();
  const base = flags.base || "main";
  if (base !== "main") die("only --base main is supported");

  git(["rev-parse", "--is-inside-work-tree"]);
  const status = String(git(["status", "--porcelain"])).trim();
  if (status) {
    die("working tree is not clean — commit your changes locally first (do not commit .env or secrets)");
  }
  try {
    git(["fetch", "origin", base]);
  } catch {}
  const localBranch = String(git(["rev-parse", "--abbrev-ref", "HEAD"])).trim();
  const branch = flags.branch || localBranch;
  if (!branch.startsWith(`team/${cfg.member}/`)) {
    die(`branch must be team/${cfg.member}/<topic> (current: ${branch}); create one with: git checkout -b team/${cfg.member}/<topic>`);
  }
  const headRev = String(git(["rev-parse", "HEAD"])).trim();
  const baseRev = String(git(["rev-parse", `origin/${base}`])).trim();
  if (headRev === baseRev) die("no commits ahead of origin/main to submit");

  const { files: changed, deletions } = collectChanges(base);
  if (changed.length + deletions.length === 0) die("no diff against origin/main");
  if (changed.length + deletions.length > MAX_FILES) die(`too many changed files (max ${MAX_FILES})`);
  let total = 0;
  const files = changed.map((p) => {
    const buf = git(["show", `HEAD:${p}`], { binary: true });
    if (!Buffer.isBuffer(buf)) die(`failed to read ${p}`);
    if (buf.length > MAX_FILE_BYTES) die(`file too large: ${p}`);
    total += buf.length;
    if (total > MAX_TOTAL_BYTES) die("total changes too large (max 6 MB)");
    return { path: p, contentBase64: buf.toString("base64") };
  });

  const title = flags.title || pos[0];
  if (!title) die("usage: agent.mjs submit --title \"...\" [--body \"...\"] [--branch team/<member>/<topic>]");
  const body = flags.body || pos.slice(1).join(" ");

  const data = await api("POST", "/api/submit", {
    token: cfg.token,
    body: { title, body, branch, base, files, deletions: deletions.map((p) => ({ path: p })) },
  });
  console.log(`Submitted branch: ${data.branch}`);
  console.log(`Commit: ${data.commit}`);
  console.log(`PR #${data.pr.number}: ${data.pr.html_url}`);
  console.log(`Title: ${data.pr.title}`);
}

async function cmdStaging(args) {
  const { flags } = parseArgs(args, [], ["dry-run", "no-wait"]);
  const cfg = requireConfig();
  const data = await api("POST", "/api/deploy/staging", {
    token: cfg.token,
    body: { dry_run: flags["dry-run"] === true },
  });
  if (!data.run) {
    console.log("Staging deploy dispatched; run id not returned yet. Use: agent.mjs status");
    return;
  }
  console.log(`Staging ${data.dryRun ? "dry-run " : ""}dispatched${data.commit ? ` at ${data.commit.slice(0, 7)}` : ""}: run ${data.run.id}`);
  console.log(data.run.html_url || "");
  if (flags["no-wait"]) return;
  let last = "";
  for (let i = 0; i < 90; i++) {
    if (i > 0) await sleep(10_000);
    const st = await api("GET", `/api/deploy/status?run_id=${data.run.id}`, { token: cfg.token });
    const r = st.run;
    const line = `${r.status}${r.conclusion ? `/${r.conclusion}` : ""}`;
    if (line !== last) {
      console.log(`run ${r.id}: ${line}`);
      last = line;
    }
    if (r.failed_steps?.length) console.log(`failed steps: ${r.failed_steps.join("; ")}`);
    if (r.status === "completed") {
      console.log(`conclusion=${r.conclusion} sha=${(r.head_sha || "").slice(0, 7)}`);
      if (r.html_url) console.log(r.html_url);
      if (r.conclusion !== "success") {
        if (r.failed_steps?.length) console.log(`Failed steps: ${r.failed_steps.join("; ")}`);
        if (r.log_excerpt) console.log(`--- log excerpt ---\n${r.log_excerpt}`);
      }
      process.exitCode = r.conclusion === "success" ? 0 : 1;
      return;
    }
  }
  die("timed out waiting for staging workflow");
}

async function cmdStatus(args) {
  const { pos } = parseArgs(args, [], []);
  const cfg = requireConfig();
  const runId = pos[0];
  const qs = runId ? `?run_id=${encodeURIComponent(runId)}` : "";
  const data = await api("GET", `/api/deploy/status${qs}`, { token: cfg.token });
  if (data.run) {
    const r = data.run;
    console.log(`${r.status}${r.conclusion ? `/${r.conclusion}` : ""} sha=${(r.head_sha || "").slice(0, 7)} ${r.html_url || ""}`);
    if (r.failed_steps?.length) console.log(`Failed steps: ${r.failed_steps.join("; ")}`);
    if (r.conclusion && r.conclusion !== "success" && r.log_excerpt) {
      console.log(`--- log excerpt ---\n${r.log_excerpt}`);
    }
  } else {
    for (const r of data.runs || []) {
      console.log(`#${r.id} ${r.status}${r.conclusion ? `/${r.conclusion}` : ""} ${r.head_branch} ${(r.head_sha || "").slice(0, 7)} ${r.created_at}`);
    }
  }
}

async function cmdChanges(args) {
  const { pos } = parseArgs(args, [], []);
  const cfg = requireConfig();
  if (pos[0]) {
    const data = await api("GET", `/api/changes/${encodeURIComponent(pos[0])}`, { token: cfg.token });
    console.log(JSON.stringify(data.change, null, 2));
    return;
  }
  const data = await api("GET", "/api/changes", { token: cfg.token });
  for (const c of data.changes || []) {
    console.log(`#${c.number} [${c.head}] ${c.title} (${c.updated_at}) ${c.html_url}`);
  }
}

async function cmdAdminEnroll(args) {
  const { flags } = parseArgs(args, ["member", "role"], []);
  if (!flags.member) die("usage: agent.mjs admin-enroll --member <name> [--role team|owner]");
  const data = await api("POST", "/api/admin/enroll-code", {
    token: adminToken(),
    body: { member: flags.member, role: flags.role || "team" },
  });
  console.log(`Enrollment code for ${data.member} (role ${data.role}), expires in ${data.expiresInSec}s:`);
  console.log(data.code);
}

async function cmdAdminDevices() {
  const data = await api("GET", "/api/admin/devices", { token: adminToken() });
  for (const d of data.devices || []) console.log(`${d.id} ${d.member} ${d.role} ${d.createdAt}`);
}

async function cmdAdminRevoke(args) {
  const { pos } = parseArgs(args, [], []);
  if (!pos[0]) die("usage: agent.mjs admin-revoke <device-id>");
  const data = await api("DELETE", `/api/admin/devices/${encodeURIComponent(pos[0])}`, { token: adminToken() });
  console.log(`revoked ${data.revoked}`);
}

function usage() {
  console.log(`Aksaraa Release Gateway agent helper

Usage:
  node scripts/agent-release/agent.mjs enroll <code>
  node scripts/agent-release/agent.mjs whoami
  node scripts/agent-release/agent.mjs submit --title "..." [--body "..."] [--branch team/<member>/<topic>]
  node scripts/agent-release/agent.mjs staging [--dry-run] [--no-wait]
  node scripts/agent-release/agent.mjs status [run_id]
  node scripts/agent-release/agent.mjs changes [pr_number]
  node scripts/agent-release/agent.mjs admin-enroll --member <name> [--role team|owner]   (owner only)
  node scripts/agent-release/agent.mjs admin-devices                                  (owner only)
  node scripts/agent-release/agent.mjs admin-revoke <device-id>                        (owner only)
`);
}

const [cmd, ...rest] = process.argv.slice(2);
if (!cmd || cmd === "-h" || cmd === "--help") {
  usage();
  process.exit(0);
}

try {
  switch (cmd) {
    case "enroll": await cmdEnroll(rest); break;
    case "whoami": await cmdWhoami(rest); break;
    case "submit": await cmdSubmit(rest); break;
    case "staging": await cmdStaging(rest); break;
    case "status": await cmdStatus(rest); break;
    case "changes": await cmdChanges(rest); break;
    case "admin-enroll": await cmdAdminEnroll(rest); break;
    case "admin-devices": await cmdAdminDevices(rest); break;
    case "admin-revoke": await cmdAdminRevoke(rest); break;
    default:
      usage();
      die(`unknown command: ${cmd}`);
  }
} catch (e) {
  die(e?.message || String(e));
}

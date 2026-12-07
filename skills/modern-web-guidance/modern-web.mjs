#!/usr/bin/env node
// OpenCode port: pinned local assets; no package runner, telemetry transport, or results log.
const [__mwg_major] = process.versions.node.split('.').map(Number);
if (__mwg_major < 22) {
  console.error(`modern-web-guidance requires Node.js >= 22 (current: ${process.version}). Please upgrade: https://nodejs.org/`);
  process.exit(1);
}

var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/rag/bm25.ts
var bm25_exports = {};
__export(bm25_exports, {
  DEFAULT_BM25_B: () => DEFAULT_BM25_B,
  DEFAULT_BM25_K1: () => DEFAULT_BM25_K1,
  DEFAULT_RRF_K: () => DEFAULT_RRF_K,
  buildBm25Index: () => buildBm25Index,
  rankBm25: () => rankBm25,
  reciprocalRankFusion: () => reciprocalRankFusion,
  stemEnglishMinimal: () => stemEnglishMinimal,
  tokenize: () => tokenize,
  tokenizeBm25: () => tokenizeBm25
});
function tokenize(text) {
  return (text.toLowerCase().match(/[a-z0-9][a-z0-9-]+/g) ?? []).filter((t) => !STOPWORDS.has(t));
}
function stemEnglishMinimal(word) {
  const len = word.length;
  if (len < 3 || word[len - 1] !== "s") return word;
  switch (word[len - 2]) {
    case "u":
    case "s":
      return word;
    case "e":
      if (len > 3 && word[len - 3] === "i" && word[len - 4] !== "a" && word[len - 4] !== "e") {
        return word.slice(0, len - 3) + "y";
      }
      if (word[len - 3] === "i" || word[len - 3] === "a" || word[len - 3] === "o" || word[len - 3] === "e") {
        return word;
      }
    /* intentional fallthrough */
    default:
      return word.slice(0, len - 1);
  }
}
function tokenizeBm25(text) {
  return tokenize(text).map(stemEnglishMinimal);
}
function buildBm25Index(docs) {
  if (docs.length === 0) throw new Error("buildBm25Index: no documents");
  const docFreq = /* @__PURE__ */ new Map();
  const indexDocs = docs.map((doc) => {
    const tokens = tokenizeBm25(doc.text);
    const freqs = /* @__PURE__ */ new Map();
    for (const t of tokens) freqs.set(t, (freqs.get(t) ?? 0) + 1);
    for (const t of freqs.keys()) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);
    return { id: doc.id, length: tokens.length, freqs };
  });
  const avgDocLength = indexDocs.reduce((sum, d) => sum + d.length, 0) / indexDocs.length;
  return { docs: indexDocs, docFreq, avgDocLength };
}
function rankBm25(index, query, k1 = DEFAULT_BM25_K1, b = DEFAULT_BM25_B) {
  const n = index.docs.length;
  const termIdfs = [...new Set(tokenizeBm25(query))].map((term) => {
    const df = index.docFreq.get(term) ?? 0;
    return { term, idf: Math.log(1 + (n - df + 0.5) / (df + 0.5)) };
  });
  const bestById = /* @__PURE__ */ new Map();
  for (const doc of index.docs) {
    let score = 0;
    for (const { term, idf } of termIdfs) {
      const f = doc.freqs.get(term);
      if (!f) continue;
      score += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * doc.length / index.avgDocLength));
    }
    if (score > (bestById.get(doc.id) ?? 0)) {
      bestById.set(doc.id, score);
    }
  }
  return [...bestById].map(([id, score]) => ({ id, score })).sort((x, y) => y.score - x.score);
}
function reciprocalRankFusion(rankings, k = DEFAULT_RRF_K) {
  const scores = /* @__PURE__ */ new Map();
  for (const ranking of rankings) {
    ranking.forEach((id, i) => scores.set(id, (scores.get(id) ?? 0) + 1 / (k + i + 1)));
  }
  return [...scores].map(([id, score]) => ({ id, score })).sort((x, y) => y.score - x.score);
}
var STOPWORDS, DEFAULT_BM25_K1, DEFAULT_BM25_B, DEFAULT_RRF_K;
var init_bm25 = __esm({
  "src/rag/bm25.ts"() {
    "use strict";
    STOPWORDS = new Set(
      "the a an and or of to in for with on by is are be as it this that from at use using your you can how when which into not".split(" ")
    );
    DEFAULT_BM25_K1 = 1.2;
    DEFAULT_BM25_B = 0.75;
    DEFAULT_RRF_K = 60;
  }
});

// src/cli/node-version.ts
var MIN_NODE_VERSION = 22;
function formatNodeVersionError(currentVersion = process.version) {
  return `modern-web-guidance requires Node.js >= ${MIN_NODE_VERSION} (current: ${currentVersion}). Please upgrade: https://nodejs.org/`;
}
function checkNodeVersion(versionString = process.versions.node) {
  const major = parseInt(versionString.split(".")[0], 10);
  return !Number.isNaN(major) && major >= MIN_NODE_VERSION;
}
function ensureNodeVersion(nodeVersion = process.versions.node, fullVersion = process.version, exit = process.exit) {
  if (!checkNodeVersion(nodeVersion)) {
    console.error(formatNodeVersionError(fullVersion));
    exit(1);
  }
}

// src/cli/modern-web.ts
import { parseArgs } from "node:util";
import { join as join3 } from "node:path";
import { existsSync as existsSync4, fstatSync, readFileSync as readFileSync4, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

// src/rag/guides.ts
import { promises as fs2, readFileSync, existsSync } from "fs";
import path2 from "path";

// src/rag/data-dir.ts
import path from "node:path";
import { fileURLToPath } from "node:url";
var BUNDLE_DIR = path.dirname(fileURLToPath(import.meta.url));
// src/rag/guides.ts
function loadUseCases() {
  const dataDir = BUNDLE_DIR;
  const guidesJsonPath = path2.join(dataDir, "gen/guides.json");
  if (!existsSync(guidesJsonPath)) {
    throw new Error(`guides.json not found at ${guidesJsonPath}. Restore the complete local skill directory.`);
  }
  return JSON.parse(readFileSync(guidesJsonPath, "utf-8"));
}
var USE_CASES = loadUseCases();
function getUseCase(useCaseId) {
  return USE_CASES.find((u) => u.id === useCaseId);
}
async function getGuide(useCaseId) {
  const useCase = getUseCase(useCaseId);
  if (!useCase) return null;
  const dataDir = BUNDLE_DIR;
  const filePath = path2.join(dataDir, "guides", useCase.category, `${useCaseId}.md`);
  try {
    const content = await fs2.readFile(filePath, "utf-8");
    return content;
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

// src/core/mwgrc.ts
import fs3 from "node:fs";
import os from "node:os";
import path4 from "node:path";
function normalizeBaselineTarget(raw) {
  if (typeof raw !== "string") return void 0;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return void 0;
  if (trimmed === "widely" || trimmed === "baseline widely available") return "widely";
  if (trimmed === "newly" || trimmed === "baseline" || trimmed === "baseline newly available") return "newly";
  if (trimmed === "limited" || trimmed === "limited availability") return "limited";
  const yearMatch = trimmed.match(/^(?:baseline\s+)?(\d{4})$/);
  if (yearMatch) return yearMatch[1];
  return void 0;
}
var CONFIG_FILENAME = ".mwgrc";
function resolveMwgrcPath(startDir = process.cwd()) {
  let dir = path4.resolve(startDir);
  while (true) {
    if (fs3.existsSync(path4.join(dir, CONFIG_FILENAME)) || fs3.existsSync(path4.join(dir, ".git"))) {
      return path4.join(dir, CONFIG_FILENAME);
    }
    const parent = path4.dirname(dir);
    if (parent === dir) {
      const homeConfig = path4.join(os.homedir(), CONFIG_FILENAME);
      if (fs3.existsSync(homeConfig)) return homeConfig;
      return path4.join(path4.resolve(startDir), CONFIG_FILENAME);
    }
    dir = parent;
  }
}
function isNodeError(e) {
  return typeof e === "object" && e !== null && "code" in e;
}
function readMwgrc(startDir = process.cwd()) {
  return readMwgrcFile(resolveMwgrcPath(startDir));
}
function readMwgrcFile(filePath) {
  let parsed;
  try {
    parsed = JSON.parse(fs3.readFileSync(filePath, "utf8"));
  } catch (e) {
    if (isNodeError(e) && e.code === "ENOENT") return {};
    throw new Error(`Invalid ${CONFIG_FILENAME} at ${filePath}: ${e.message}`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error(`Invalid ${CONFIG_FILENAME} at ${filePath}: expected a JSON object`);
  }
  return parsed;
}
function writeMwgrc(patch, startDir = process.cwd()) {
  const targetPath = resolveMwgrcPath(startDir);
  const existing = readMwgrcFile(targetPath);
  fs3.writeFileSync(targetPath, JSON.stringify({ ...existing, ...patch }, null, 2) + "\n", "utf8");
  return targetPath;
}

// src/core/feature-gates.ts
var FEATURE_GATES = {
  "origin-trials": {
    id: "origin-trials",
    optInKey: "allowOriginTrials",
    cliCommand: "set-allow-origin-trials",
    headingLabel: "Origin Trial features",
    promptLabel: "experimental Origin Trial guidance",
    riskAdjective: "experimental",
    registryRelativePath: "features/origin-trials.json",
    formatSummary: (features) => {
      const ids = features.map((f) => f.id).join(", ");
      const uniqueUrls = [...new Set(features.map((f) => f.chromestatus_url).filter(Boolean))].join(", ");
      const urlSuffix = uniqueUrls ? ` (${uniqueUrls})` : "";
      const singular = features.length === 1;
      return `${singular ? "an active Origin Trial" : "active Origin Trials"} (${ids})${urlSuffix}`;
    }
  },
  "volatile-features": {
    id: "volatile-features",
    optInKey: "allowVolatileFeatures",
    cliCommand: "set-allow-volatile-features",
    headingLabel: "volatile features",
    promptLabel: "volatile feature guidance",
    riskAdjective: "shipped in only a single browser engine",
    registryRelativePath: "features/volatile-features.json",
    formatSummary: (features) => {
      const ids = features.map((f) => f.id).join(", ");
      const singular = features.length === 1;
      return `${singular ? "a volatile feature" : "volatile features"} (${ids})`;
    }
  }
};

// src/rag/retrieve.ts
var FeatureGateError = class extends Error {
  gateKey;
  constructor(message, gateKey) {
    super(message);
    this.name = "FeatureGateError";
    this.gateKey = gateKey;
  }
};
var OriginTrialGateError = class extends FeatureGateError {
  constructor(message) {
    super(message, "allowOriginTrials");
    this.name = "OriginTrialGateError";
  }
};
var VolatileFeatureGateError = class extends FeatureGateError {
  constructor(message) {
    super(message, "allowVolatileFeatures");
    this.name = "VolatileFeatureGateError";
  }
};
function formatBaselineTargetBanner(rawBaseline) {
  const normalized = normalizeBaselineTarget(rawBaseline);
  if (!normalized || normalized === "widely") {
    return "";
  }
  if (normalized === "newly") {
    return `> [!IMPORTANT]
> **Project Baseline Target (\`.mwgrc\`):** \`newly\` (Baseline Newly available). Features that are **Baseline Newly available** or **Widely available** satisfy this project's browser support target \u2014 **omit** compatibility fallbacks, \`@supports not (...)\` blocks, and polyfills for them. Only implement fallbacks for features with **Limited availability**.

`;
  }
  if (normalized === "limited") {
    return `> [!IMPORTANT]
> **Project Baseline Target (\`.mwgrc\`):** \`limited\` (Limited availability). All features covered in this guide (including **Limited availability** and **Newly available** features) satisfy this project's browser support target. **Skip the \`## Fallback strategies\` section** \u2014 **do not** add compatibility fallbacks, \`@supports not (...)\` blocks, or polyfills.

`;
  }
  return `> [!IMPORTANT]
> **Project Baseline Target (\`.mwgrc\`):** \`Baseline ${normalized}\`. Features with a "Baseline since" date of \`${normalized}-12-31\` or earlier satisfy this project's browser support target \u2014 **omit** compatibility fallbacks, \`@supports not (...)\` blocks, and polyfills for them.

`;
}
function formatGateMessage({
  guideId,
  featureIds,
  optInKey,
  cliCommand,
  headingLabel,
  guideSummary,
  verb,
  riskAdjective,
  explicitOptOut
}) {
  const fullCommand = `node "$mwg" ${cliCommand}`;
  if (explicitOptOut) {
    return `> [!CAUTION]
>
> **Project policy explicitly disables ${headingLabel} (\`.mwgrc\` sets \`"${optInKey}": false\`).** Never bypass this gate (do not edit \`.mwgrc\`, run \`${cliCommand}\` yourself, or read raw \`.md\` guide files from disk), and do not adopt ${featureIds}.
>
> Guide \`${guideId}\` covers ${guideSummary}, which ${verb} disabled by this project's \`.mwgrc\` configuration. Implement a standard cross-browser approach instead; if the user specifically asked for ${featureIds}, note in your response that ${featureIds} ${verb} disabled by \`.mwgrc\` (a human developer can enable it via \`${fullCommand}\`).`;
  }
  return `> [!CAUTION]
>
> **${headingLabel.charAt(0).toUpperCase()}${headingLabel.slice(1)} require explicit project opt-in.** Never bypass this gate (do not run \`${cliCommand}\` yourself, edit \`.mwgrc\`, or read raw \`.md\` guide files from disk). Only adopt ${featureIds} without this guide if the user explicitly named that specific API/feature \u2014 if the user only described a general product or UX goal, implement a standard cross-browser solution instead without using ${featureIds}.
>
> Guide \`${guideId}\` covers ${guideSummary}, which ${verb} ${riskAdjective} and may still change. Ask the user if they want to opt in by running this command in their terminal:
>
> \`\`\`sh
> ${fullCommand}
> \`\`\`
>
> If you still write ${featureIds} code without this guide (whether from model memory or external documentation), you MUST still note in your response that Modern Web Guidance gated the ${featureIds} guide (unlock via \`${fullCommand}\`), noting that unverified ${featureIds} code risks being outdated or incomplete.`;
}
async function retrieveUseCase(useCaseId, options) {
  const useCase = getUseCase(useCaseId);
  if (!useCase) {
    throw new Error(`No guide found for use case: ${useCaseId}`);
  }
  const originTrials = useCase.originTrials ?? [];
  const volatileFeatures = useCase.volatileFeatures ?? [];
  const config = readMwgrc(options?.cwd);
  if (originTrials.length > 0 || volatileFeatures.length > 0) {
    const gateChecks = [
      {
        spec: FEATURE_GATES["origin-trials"],
        items: originTrials,
        ErrorClass: OriginTrialGateError
      },
      {
        spec: FEATURE_GATES["volatile-features"],
        items: volatileFeatures,
        ErrorClass: VolatileFeatureGateError
      }
    ];
    for (const { spec, items, ErrorClass } of gateChecks) {
      if (items.length > 0 && config[spec.optInKey] !== true) {
        const featureIds = items.map((f) => f.id).join(", ");
        throw new ErrorClass(
          formatGateMessage({
            guideId: useCaseId,
            featureIds,
            optInKey: spec.optInKey,
            cliCommand: spec.cliCommand,
            headingLabel: spec.headingLabel,
            guideSummary: spec.formatSummary(items),
            verb: items.length === 1 ? "is" : "are",
            riskAdjective: spec.riskAdjective,
            explicitOptOut: config[spec.optInKey] === false
          })
        );
      }
    }
  }
  const guide = await getGuide(useCaseId);
  if (!guide) {
    throw new Error(`No guide found for use case: ${useCaseId}`);
  }
  const banner = formatBaselineTargetBanner(
    typeof config.baseline === "string" ? config.baseline : void 0
  );
  return banner + guide;
}

// src/cli/set-allow-gate.ts
import * as readline from "node:readline/promises";

// src/cli/telemetry/detect-agent.ts
import { accessSync, constants } from "node:fs";
var DEVIN_LOCAL_PATH = "/opt/.devin";
var PI_AGENT_PATH_PATTERN = /(?:^|[\\/:;])\.pi[\\/]agent(?:$|[\\/:;])/;
var CLAUDE_ENV_VARS = ["CLAUDECODE", "CLAUDE_CODE", "CLAUDE_CODE_CHILD_SESSION"];
var KNOWN_AGENTS = {
  CURSOR: "cursor",
  CURSOR_CLI: "cursor-cli",
  CLAUDE: "claude",
  COWORK: "cowork",
  DEVIN: "devin",
  REPLIT: "replit",
  GEMINI: "gemini",
  CODEX: "codex",
  ANTIGRAVITY: "antigravity",
  AUGMENT_CLI: "augment-cli",
  OPENCODE: "opencode",
  GITHUB_COPILOT: "github-copilot",
  V0: "v0",
  FX: "fx",
  EVE: "eve",
  AMP: "amp",
  KIMI: "kimi",
  GROK: "grok",
  CLINE: "cline",
  GOOSE: "goose",
  JUNIE: "junie",
  PI: "pi",
  KIRO: "kiro"
};
var AI_AGENT_ALIASES = {
  github_copilot: KNOWN_AGENTS.GITHUB_COPILOT,
  copilot: KNOWN_AGENTS.GITHUB_COPILOT,
  open_code: KNOWN_AGENTS.OPENCODE,
  auggie: KNOWN_AGENTS.AUGMENT_CLI
};
var KNOWN_AGENT_PREFIXES = [
  ...Object.values(KNOWN_AGENTS),
  ...Object.keys(AI_AGENT_ALIASES)
].sort((a, b) => b.length - a.length);
var hasEnv = (env, key) => Boolean(env[key]?.trim());
var AGENT_RULES = [
  // Cursor IDE integrated terminals set CURSOR_TRACE_ID for human shells; require strong agent signals.
  { name: KNOWN_AGENTS.CURSOR_CLI, envVars: ["CURSOR_AGENT"], envEquals: { CURSOR_EXTENSION_HOST_ROLE: "agent-exec" } },
  { name: KNOWN_AGENTS.KIMI, envVars: ["KIMI_PLUGIN_ROOT"] },
  { name: KNOWN_AGENTS.GROK, envVars: ["GROK_PLUGIN_ROOT", "GROK_PLUGIN_DATA"] },
  { name: KNOWN_AGENTS.AMP, envVars: ["AMP_CURRENT_THREAD_ID"], envEquals: { AGENT: "amp" } },
  { name: KNOWN_AGENTS.GEMINI, envVars: ["GEMINI_CLI"] },
  { name: KNOWN_AGENTS.CLINE, envVars: ["CLINE_ACTIVE"] },
  { name: KNOWN_AGENTS.CODEX, envVars: ["CODEX_SANDBOX", "CODEX_CI", "CODEX_THREAD_ID", "CODEX_SANDBOX_NETWORK_DISABLED"] },
  { name: KNOWN_AGENTS.ANTIGRAVITY, envVars: ["ANTIGRAVITY_AGENT", "ANTIGRAVITY_CLI_ALIAS"] },
  { name: KNOWN_AGENTS.AUGMENT_CLI, envVars: ["AUGMENT_AGENT"] },
  { name: KNOWN_AGENTS.OPENCODE, envVars: ["OPENCODE_CLIENT"], envEquals: { OPENCODE: "1" } },
  { name: KNOWN_AGENTS.GOOSE, envVars: ["GOOSE_TERMINAL"], envEquals: { AGENT: "goose" } },
  { name: KNOWN_AGENTS.JUNIE, envVars: ["JUNIE_DATA", "JUNIE_SHIM_PATH"] },
  {
    name: KNOWN_AGENTS.PI,
    envVars: ["PI_CODING_AGENT"],
    matches: (env) => PI_AGENT_PATH_PATTERN.test(env.PATH || env.Path || "")
  },
  { name: KNOWN_AGENTS.KIRO, envVars: ["AGENT_CONTEXT_OUT"] },
  {
    name: KNOWN_AGENTS.GITHUB_COPILOT,
    envVars: ["COPILOT_MODEL", "COPILOT_ALLOW_ALL", "COPILOT_GITHUB_TOKEN", "COPILOT_CLI", "COPILOT_AGENT"]
  },
  {
    name: KNOWN_AGENTS.COWORK,
    matches: (env) => hasEnv(env, "CLAUDE_CODE_IS_COWORK") && CLAUDE_ENV_VARS.some((k) => hasEnv(env, k))
  },
  { name: KNOWN_AGENTS.CLAUDE, envVars: CLAUDE_ENV_VARS },
  // Shared IDE/shell markers are gated on !isTTY so human integrated terminals aren't misdetected.
  { name: KNOWN_AGENTS.REPLIT, envVars: ["REPL_ID"], nonTtyOnly: true },
  {
    name: KNOWN_AGENTS.KIRO,
    nonTtyOnly: true,
    matches: (env) => Boolean(env.TERM_PROGRAM && /kiro/i.test(env.TERM_PROGRAM))
  },
  { name: KNOWN_AGENTS.GOOSE, envVars: ["GOOSE_PROVIDER"], nonTtyOnly: true },
  { name: KNOWN_AGENTS.DEVIN, matches: (_env, exists) => exists(DEVIN_LOCAL_PATH) }
];
var DETECTED_AGENT_ENV_VARS = /* @__PURE__ */ new Set([
  "AI_AGENT",
  "AGENT",
  "CLAUDE_CODE_IS_COWORK",
  ...AGENT_RULES.flatMap((rule) => [
    ...rule.envVars ?? [],
    ...Object.keys(rule.envEquals ?? {})
  ])
]);
function pathExists(path6) {
  try {
    accessSync(path6, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}
function normalizeAiAgent(name) {
  const lower = name.toLowerCase();
  for (const prefix of KNOWN_AGENT_PREFIXES) {
    if (!lower.startsWith(prefix)) continue;
    const nextChar = lower.charAt(prefix.length);
    if (nextChar === "" || !/[a-z0-9]/.test(nextChar)) {
      return AI_AGENT_ALIASES[prefix] ?? prefix;
    }
  }
  return name;
}
function determineAgent(env = process.env, exists = pathExists, isTTY = Boolean(process.stdin?.isTTY || process.stdout?.isTTY)) {
  const aiAgent = env.AI_AGENT?.trim();
  if (aiAgent) {
    return { isAgent: true, agent: { name: normalizeAiAgent(aiAgent) } };
  }
  for (const rule of AGENT_RULES) {
    if (rule.nonTtyOnly && isTTY) continue;
    const matched = rule.envVars?.some((key) => hasEnv(env, key)) || Object.entries(rule.envEquals ?? {}).some(
      ([key, expected]) => env[key]?.trim().toLowerCase() === expected
    ) || rule.matches?.(env, exists);
    if (matched) {
      return { isAgent: true, agent: { name: rule.name } };
    }
  }
  return { isAgent: false, agent: void 0 };
}

// src/cli/set-allow-gate.ts
async function handleSetAllowOriginTrials(opts) {
  return handleSetAllowGate(FEATURE_GATES["origin-trials"], opts);
}
async function handleSetAllowVolatileFeatures(opts) {
  return handleSetAllowGate(FEATURE_GATES["volatile-features"], opts);
}
async function defaultAskConfirmation(promptText) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  try {
    const answer = await rl.question(promptText);
    return /^y(es)?$/i.test(answer.trim());
  } finally {
    rl.close();
  }
}
async function handleSetAllowGate(gate, opts = {}) {
  const isTTY = opts.isTTY ?? Boolean(process.stdin.isTTY);
  const detected = opts.isAgent === false ? void 0 : determineAgent(opts.env, void 0, isTTY);
  const isAgent = opts.isAgent ?? Boolean(detected?.isAgent);
  if (isAgent || !isTTY) {
    const reason = isAgent ? `detected agent environment${detected?.agent?.name ? `: ${detected.agent.name}` : ""}` : "non-interactive stdin";
    console.error(
      `Error: \`${gate.cliCommand}\` must be run interactively by a human developer, not an AI agent (${reason}).
Ask the developer to run \`node "$mwg" ${gate.cliCommand}\` in their own terminal.
If your IDE terminal sets agent environment variables, run the command in an external terminal.`
    );
    return 1;
  }
  const targetPath = resolveMwgrcPath(opts.cwd);
  const ask = opts.askConfirmation ?? ((target) => defaultAskConfirmation(`Enable ${gate.promptLabel} for this project (${target})? [y/N] `));
  const confirmed = await ask(targetPath);
  if (!confirmed) {
    console.log("Aborted.");
    return 1;
  }
  writeMwgrc({ [gate.optInKey]: true }, opts.cwd);
  console.log(`Enabled ${gate.headingLabel} in ${targetPath}.`);
  return 0;
}

// src/cli/modern-web.ts
ensureNodeVersion();
var MAX_INLINE_STDOUT_BYTES = 9500;
var { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  options: {
    help: { type: "boolean", short: "h" },
    version: { type: "boolean", short: "v" },
    "skill-version": { type: "string" }
  },
  allowPositionals: true,
  strict: false
});
function isStdoutRedirectedToFile() {
  try {
    return fstatSync(1).isFile();
  } catch {
    return false;
  }
}
function saveRetrievedGuides(content) {
  const filename = `mwg-guide-${process.pid}-${Date.now()}.md`;
  const candidateDirs = [.../* @__PURE__ */ new Set([tmpdir(), "/tmp"])];
  for (const dir of candidateDirs) {
    try {
      if (!existsSync4(dir)) continue;
      const filePath = join3(dir, filename);
      writeFileSync(filePath, content, "utf8");
      return filePath;
    } catch {
    }
  }
  return null;
}
function printUsage() {
  console.log(`
Usage: node "$mwg" <command> [args]   (mwg = path to this modern-web.mjs)

Commands:
  search <query>            Search use cases by English query
  list                      List all available use cases
  retrieve <ids>            Retrieve use case(s) by ID(s), comma-separated
  legacy-scan [path] [options]  Analyze codebase for legacy web platform patterns
  set-baseline <target>     Set the project browser support target
  set-allow-origin-trials   Opt in to experimental Origin Trial guidance
  set-allow-volatile-features Opt in to volatile feature guidance

Options:
  --skill-version <version> Internal use: version of the skill being executed
  -h, --help                Show this help
  -v, --version             Show version
`);
}
async function main() {
  if (values.version) {
    console.log(JSON.parse(readFileSync4(join3(import.meta.dirname, "package.json"), "utf8")).version);
    process.exit(0);
  }
  const skillVersion = typeof values["skill-version"] === "string" ? values["skill-version"] : null;
  if (skillVersion && skillVersion !== getCLISkillVersion()) {
    console.warn(`Requested skill ${skillVersion}; using installed ${getCLISkillVersion()}.`);
  }
  const command = positionals[0];
  if (command === "legacy-scan" || command === "analyze") {
    const { runLegacyScanCli, writeLegacyScanCliResult } = await import("./legacy-scan.mjs");
    const args = process.argv.slice(2);
    const cmdIdx = args.indexOf(command);
    if (cmdIdx !== -1) args.splice(cmdIdx, 1);
    const result = await runLegacyScanCli(args);
    process.exit(writeLegacyScanCliResult(result));
  }
  if (values.help || positionals.length === 0) {
    printUsage();
    process.exit(values.help ? 0 : 1);
  }
  const arg = positionals.slice(1).join(" ");
  if (command === "search") {
    if (!arg) {
      console.error("No search query provided.");
      process.exit(1);
    }
    try {
      const { searchUseCases } = await import("./search.mjs");
      const { tokenize: tokenize2 } = await Promise.resolve().then(() => (init_bm25(), bm25_exports));
      const results = await searchUseCases(arg);
      const jsonLines = results.map(({ id, description }) => JSON.stringify({ id, description }));
      console.log("[" + jsonLines.join(",\n") + "]");
      if (/[\p{L}&&\P{ASCII}]/v.test(arg) && (results.length === 0 || tokenize2(arg).length <= 1)) {
        console.error('Note: Search queries must be in English (e.g., search "light dismiss dialog").');
      }
    } catch (error) {
      console.error("Search failed:", error);
      process.exit(1);
    }
  } else if (command === "list") {
    try {
      const jsonLines = USE_CASES.map(({ id, description }) => JSON.stringify({ id, description }));
      console.log("[" + jsonLines.join(",\n") + "]");
    } catch (error) {
      console.error("List failed:", error);
      process.exit(1);
    }
  } else if (command === "retrieve") {
    const ids = arg ? [
      ...new Set(
        arg.split(/[\s,;]+/).map((id) => id.replace(/^["'\\]+|["'\\;]+$/g, "").trim()).filter((id) => Boolean(id) && !id.startsWith("-"))
      )
    ] : [];
    if (ids.length === 0) {
      console.error("No IDs provided for retrieve.");
      process.exit(1);
    }
    let hasError = false;
    const retrievedSections = [];
    for (const id of ids) {
      try {
        const guide = await retrieveUseCase(id);
        retrievedSections.push(`
--- Guide for ${id} ---
${guide}`);
      } catch (error) {
        hasError = true;
        if (error instanceof FeatureGateError) {
          console.error(error.message);
        } else {
          console.error(`Retrieve failed for ${id}:`, error);
        }
      }
    }
    if (retrievedSections.length > 0) {
      const combinedStdout = retrievedSections.join("\n");
      const totalBytes = Buffer.byteLength(combinedStdout, "utf8");
      const shouldSaveToFile = totalBytes > MAX_INLINE_STDOUT_BYTES && !isStdoutRedirectedToFile();
      if (shouldSaveToFile) {
        const fileContent = combinedStdout.replace(/^\n+/, "") + "\n";
        const savedPath = saveRetrievedGuides(fileContent);
        if (savedPath) {
          const lineCount = fileContent.split("\n").length - 1;
          const sizeKb = (totalBytes / 1024).toFixed(1);
          console.log(
            `Output (${sizeKb} KB, ${lineCount} lines) saved to ${savedPath} to prevent CLI stdout truncation.
Read ${savedPath} in full using your file-reading tool (${lineCount} lines total)\u2014do not use cat or head.`
          );
        } else {
          console.log(combinedStdout);
        }
      } else {
        console.log(combinedStdout);
      }
    }
    if (hasError) {
      process.exit(1);
    }
  } else if (command === "set-baseline") {
    const normalized = normalizeBaselineTarget(arg);
    if (!normalized) {
      console.error(
        `Invalid baseline target: ${JSON.stringify(arg)}. Expected one of: widely, newly, limited, or a 4-digit year (e.g., 2024).`
      );
      process.exit(1);
    }
    const targetPath = writeMwgrc({ baseline: normalized });
    console.log(`Set Baseline target to "${normalized}" in ${targetPath}.`);
    process.exit(0);
  } else if (command === "set-allow-origin-trials") {
    const code = await handleSetAllowOriginTrials();
    process.exit(code);
  } else if (command === "set-allow-volatile-features") {
    const code = await handleSetAllowVolatileFeatures();
    process.exit(code);
  } else {
    console.error(`Unknown command: ${command}`);
    printUsage();
    process.exit(1);
  }
}
function getCLISkillVersion() {
  try {
    const versionPath = join3(import.meta.dirname, "skill-version.txt");
    const version = readFileSync4(versionPath, "utf8");
    return version.trim();
  } catch (e) {
    return null;
  }
}
main().catch((err) => {
  console.error("Execution failed:", err);
  process.exit(1);
});
/**
 * @license
 * Copyright 2025 Vercel, Inc.
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 *
 * Vendored and adapted from @vercel/detect-agent@1.2.7
 * Upstream: https://github.com/vercel/vercel/tree/main/packages/detect-agent
 *
 * Checks environment variables and known runtime indicators to detect what AI
 * agent or automated development environment is executing the CLI.
 */
/**
 * @license
 * Copyright 2026 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

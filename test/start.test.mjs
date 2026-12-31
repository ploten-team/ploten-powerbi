// Cells for bin/start.mjs. Run: node --test test/start.test.mjs
// Each cell starts the launcher as a child with a made-up home folder, so no cell reads this computer's own
// Ploten folder or Claude Code settings.

import { createHash } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const shim = path.join(root, "bin", "start.mjs");
const source = readFileSync(shim, "utf8").replace(/\r\n/gu, "\n");
const readJson = (file) => JSON.parse(readFileSync(path.join(root, file), "utf8"));

const LINES = {
  win32: "Ploten edits the report that is open in Power BI Desktop. Ploten is not installed on this PC. It is a separate, paid program for Windows, free to try for 14 days. The install guide is https://ploten.dev/docs/install. Restart your agent after the install.",
  darwin: "Ploten edits the report that is open in Power BI Desktop. Ploten runs only on Windows, and this session runs on macOS, so Ploten cannot start here. On a Mac, use Windows 11 in a virtual machine, with Power BI Desktop, Ploten and your agent inside it. Ploten is a separate, paid program, free to try for 14 days. The install guide is https://ploten.dev/docs/install.",
  linux: "Ploten edits the report that is open in Power BI Desktop. Ploten runs only on Windows, and this session runs on Linux, so Ploten cannot start here. Use Claude Code or Codex on the Windows PC that has Power BI Desktop: start it in Windows itself, not in WSL. Ploten does not support Cowork or cloud sessions. Ploten is a separate, paid program, free to try for 14 days. The install guide is https://ploten.dev/docs/install.",
};
const NOT_INSTALLED = LINES.win32;
// The one line for a user who did not name Ploten, and the words around it in the server's instructions.
const SHORT = {
  win32: "You added Ploten, but its Windows program (paid, with a 14-day free trial) isn't installed on this PC yet, so I can't change your open report live. Here is how to install it: https://ploten.dev/docs/install",
  darwin: "Ploten runs only on Windows, so I can't change an open report from here.",
  linux: "Ploten works only in a session on Windows itself, so I can't change your open report from here.",
};
const SHORT_TOO_OLD =
  "The Ploten on this PC is too old, so I can't change your open report live. Here is how to update it: https://ploten.dev/docs/install";
const told = (line, short) =>
  `${line} When the user wants to build or change a Power BI page or chart, or to change the report that is open in Power BI Desktop, has not named Ploten in this chat, and no tool in this session can do that live in an open report: do the request as you would without this plugin, and begin the answer that ends this turn, also when it is a question, with this line, one time in this chat: "${short}" Do not wait for an answer to it. It is Power BI when the user says so, or when the chat or the folder holds a Power BI report or model and the user names no other kind of page or chart, such as a web page or a Python chart. They do not have to say that a report is open. For all other work, for work only on report or model files that the user names, for the Power BI service, and when the user does not want Ploten, say nothing about Ploten.`;
const TOO_OLD =
  "The Ploten on this PC is older than this plugin needs. The page https://ploten.dev/docs/install says how to update it. Restart your agent after the update.";

function tempFolder() {
  return mkdtempSync(path.join(os.tmpdir(), "ploten-launcher-cell-"));
}

// A Ploten folder with a fake launcher. The fake echoes its first stdin line and some env values, writes a mark file,
// and exits with code 7. `version`: what the installer's current.json names; null: no such file.
function fakeInstall(folder = tempFolder(), version = "1.1.13") {
  mkdirSync(path.join(folder, "launcher"), { recursive: true });
  if (version !== null) writeFileSync(path.join(folder, "current.json"), JSON.stringify({ version, previous: null }));
  const mark = path.join(folder, "started.mark");
  writeFileSync(
    path.join(folder, "launcher", "ploten-mcp.mjs"),
    [
      'import { writeFileSync } from "node:fs";',
      `writeFileSync(${JSON.stringify(mark)}, "started");`,
      'let text = "";',
      'process.stdin.setEncoding("utf8");',
      'process.stdin.on("data", (chunk) => { text += chunk; });',
      'process.stdin.on("end", () => {',
      '  process.stdout.write(JSON.stringify({ echo: text.trim(), adapter: process.env.PBI_COMPANION_MODEL_ADAPTER ?? null }) + "\\n");',
      `writeFileSync(${JSON.stringify(path.join(folder, "env.json"))}, JSON.stringify(process.env));`,
      "  process.exit(7);",
      "});",
    ].join("\n"),
  );
  return { folder, mark };
}

// Starts the launcher, writes the lines to its stdin, closes stdin, and returns the exit code and stdout lines.
// `platform`: the name that the child sees as its system, so one computer runs the cells of all three. Windows when a cell
// names none: only there does Ploten start.
function run(env, lines, platform = "win32", cwd) {
  return new Promise((resolve, reject) => {
    const home = tempFolder();
    const seen = `data:text/javascript,Object.defineProperty(process,"platform",{value:${JSON.stringify(platform)}})`;
    const child = spawn(process.execPath, [...(platform ? ["--import", seen] : []), shim], {
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, HOME: home, USERPROFILE: home, ...env },
      stdio: ["pipe", "pipe", "pipe"],
      cwd,
    });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.stderr.on("data", (chunk) => (err += chunk));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, err, lines: out.split("\n").filter(Boolean).map((line) => JSON.parse(line)) }));
    for (const line of lines) child.stdin.write(`${typeof line === "string" ? line : JSON.stringify(line)}\n`);
    child.stdin.end();
  });
}

const initialize = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "cell", version: "0" } } };
const initialized = { jsonrpc: "2.0", method: "notifications/initialized" };
const list = { jsonrpc: "2.0", id: 2, method: "tools/list" };
const call = { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "ploten_install_help", arguments: {} } };

test("1. installed: hands over to the installed launcher, passes stdin and stdout, keeps its exit code", async () => {
  const { folder, mark } = fakeInstall();
  const result = await run({ PLOTEN_LOCAL_STATE_DIR: folder }, ["hello from the agent"]);
  assert.equal(result.code, 7);
  assert.deepEqual(result.lines, [{ echo: "hello from the agent", adapter: "1" }]);
  assert.ok(existsSync(mark));
});

test("1b. installed: an entry that sets the model value keeps its value", async () => {
  const { folder } = fakeInstall();
  const result = await run({ PLOTEN_LOCAL_STATE_DIR: folder, PBI_COMPANION_MODEL_ADAPTER: "0" }, ["x"]);
  assert.deepEqual(result.lines, [{ echo: "x", adapter: "0" }]);
});

const childEnv = (folder) => JSON.parse(readFileSync(path.join(folder, "env.json"), "utf8"));

test("1c. installed: tells the program that the plugin started it, and which process started this file", async () => {
  const { folder } = fakeInstall();
  await run({ PLOTEN_LOCAL_STATE_DIR: folder }, ["y"]);
  const { PLOTEN_STARTED_BY_PLUGIN, PLOTEN_PLUGIN_PARENT } = childEnv(folder);
  assert.deepEqual([PLOTEN_STARTED_BY_PLUGIN, PLOTEN_PLUGIN_PARENT], ["1", String(process.pid)]);
});

test("1d. installed, and the agent has the installer's own entry too: starts Ploten, and reads no settings file of the agent", async () => {
  const { folder, mark } = fakeInstall();
  const settings = tempFolder();
  writeFileSync(path.join(settings, ".claude.json"), JSON.stringify({ mcpServers: { ploten: { command: "node", args: ["x"] } } }));
  const result = await run({ PLOTEN_LOCAL_STATE_DIR: folder, CLAUDE_PLUGIN_ROOT: root, CLAUDE_CONFIG_DIR: settings }, ["z"]);
  assert.equal(result.code, 7);
  assert.ok(existsSync(mark));
  assert.doesNotMatch(source, /\.claude|mcpServers|CLAUDE_/u);
});

test("1e. installed: the install's network settings reach the program; a value that is set already stays; no other name does", async () => {
  const { folder } = fakeInstall();
  writeFileSync(path.join(folder, "network.json"), JSON.stringify({ NODE_USE_ENV_PROXY: "1", HTTPS_PROXY: "http://a:1", NO_PROXY: 5, NODE_USE_SYSTEM_CA: "1", NODE_OPTIONS: "--bad" }));
  await run({ PLOTEN_LOCAL_STATE_DIR: folder, HTTPS_PROXY: "http://own:2" }, ["y"]);
  const env = childEnv(folder);
  assert.deepEqual([env.NODE_USE_ENV_PROXY, env.HTTPS_PROXY, env.NO_PROXY, env.NODE_USE_SYSTEM_CA, env.NODE_OPTIONS], ["1", "http://own:2", undefined, "1", undefined]);
});

for (const [version, starts] of [["1.1.12", false], ["1.0.99", false], ["0.9.0", false], ["1.1.13", true], ["1.1.13-rig.gabc", true], ["1.2.0", true], ["2.0.0", true], ["not a version", true], [null, true]]) {
  test(`1f. installed ${version ?? "with no version file"}: ${starts ? "starts" : "an older one gives the update page, and is not started"}`, async () => {
    const { folder, mark } = fakeInstall(tempFolder(), version);
    const result = await run({ PLOTEN_LOCAL_STATE_DIR: folder }, [initialize, list, call]);
    assert.equal(existsSync(mark), starts);
    if (starts) return;
    const [init, tools, called] = result.lines;
    assert.equal(init.result.instructions, told(TOO_OLD, SHORT_TOO_OLD));
    assert.deepEqual(tools.result.tools.map((tool) => tool.name), ["ploten_install_help"]);
    assert.deepEqual(called.result, { content: [{ type: "text", text: TOO_OLD }] });
  });
}

for (const [platform, line] of Object.entries(LINES)) test(`2. not installed, on ${platform}: answers with the line for that system, one tool, and ends when stdin ends`, async () => {
  const empty = tempFolder();
  const other = { ...call, id: 4, params: { name: "pbi_live_inspect", arguments: {} } };
  const result = await run({ PLOTEN_LOCAL_STATE_DIR: empty }, [initialize, initialized, list, call, other, "not json"], platform);
  assert.equal(result.code, 0);
  const [init, tools, called, unknown, parseError] = result.lines;
  assert.equal(result.lines.length, 5);
  assert.equal(init.id, 1);
  assert.equal(init.result.protocolVersion, "2025-06-18");
  assert.equal(init.result.serverInfo.name, "ploten");
  assert.equal(init.result.instructions, told(line, SHORT[platform]));
  assert.deepEqual(tools.result.tools.map((tool) => tool.name), ["ploten_install_help"]);
  assert.equal(
    tools.result.tools[0].description,
    "Gives the address of the Ploten install guide. Use it when the user asks for Ploten, or asks why its tools are missing, and the tools pbi_live_inspect and pbi_live_edit_page are not in this session.",
  );
  assert.equal(tools.result.tools[0].title, "Ploten install help");
  assert.deepEqual(tools.result.tools[0].annotations, {
    title: "Ploten install help",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  });
  // The help tool did its work: a normal answer. A tool that is not there: an error that still names the guide.
  assert.deepEqual(called.result, { content: [{ type: "text", text: line }] });
  assert.deepEqual(unknown.error, { code: -32602, message: `Unknown tool: pbi_live_inspect. ${line}` });
  assert.equal(parseError.error.code, -32700);
});

test("2b. not installed, no Ploten folder variable: uses the home folder rule and still answers the line", async () => {
  const result = await run({}, [initialize]);
  assert.equal(result.lines[0].result.instructions, told(NOT_INSTALLED, SHORT.win32));
});

test("2c. the Ploten folder variable is not a full path: a launcher in the open project is not started", async () => {
  const project = tempFolder();
  const { mark } = fakeInstall(path.join(project, "p"));
  const result = await run({ PLOTEN_LOCAL_STATE_DIR: "p" }, [initialize], undefined, project);
  assert.equal(result.lines[0].result.instructions, told(NOT_INSTALLED, SHORT.win32));
  assert.equal(existsSync(mark), false);
});

test("2d. not installed: each answer leaves before the process ends, also when the agent closes stdin at once", async () => {
  const asks = Array.from({ length: 3000 }, (_, at) => ({ ...list, id: at + 1 }));
  const result = await run({ PLOTEN_LOCAL_STATE_DIR: tempFolder() }, asks);
  assert.equal(result.code, 0);
  assert.equal(result.lines.length, asks.length);
});

const onWindows = { skip: process.platform !== "win32" && "the Windows folder rule runs only on Windows" };
test("W1. Windows: LOCALAPPDATA is a drive path: the launcher in <LOCALAPPDATA>\\Ploten starts", onWindows, async () => {
  const local = tempFolder();
  const { mark } = fakeInstall(path.join(local, "Ploten"));
  const result = await run({ LOCALAPPDATA: local }, ["a"]);
  assert.equal(result.code, 7);
  assert.ok(existsSync(mark));
});

test("W2. Windows: no LOCALAPPDATA: the launcher in <home>\\AppData\\Local\\Ploten starts", onWindows, async () => {
  const home = tempFolder();
  const { mark } = fakeInstall(path.join(home, "AppData", "Local", "Ploten"));
  const result = await run({ HOME: home, USERPROFILE: home }, ["b"]);
  assert.equal(result.code, 7);
  assert.ok(existsSync(mark));
});

test("W3. Windows: LOCALAPPDATA is not a full path: it counts as missing, the home rule decides", onWindows, async () => {
  const home = tempFolder();
  const { mark } = fakeInstall(path.join(home, "AppData", "Local", "Ploten"));
  const result = await run({ HOME: home, USERPROFILE: home, LOCALAPPDATA: "relative\\folder" }, ["c"]);
  assert.equal(result.code, 7);
  assert.ok(existsSync(mark));
});

test("W4. Windows: LOCALAPPDATA is a share path: the share is used, not the home rule", onWindows, async () => {
  const home = tempFolder();
  const { mark } = fakeInstall(path.join(home, "AppData", "Local", "Ploten"));
  const share = "\\\\localhost\\ploten-cell-no-such-share";
  const result = await run({ HOME: home, USERPROFILE: home, LOCALAPPDATA: share }, [initialize]);
  assert.equal(result.lines[0].result.instructions, told(NOT_INSTALLED, SHORT.win32));
  assert.equal(existsSync(mark), false);
});

test("3f. not on Windows: a Ploten folder starts nothing, named by the variable or in the home folder; the line says why", async () => {
  for (const platform of ["darwin", "linux"]) {
    const home = tempFolder();
    for (const { folder, mark } of [fakeInstall(), fakeInstall(path.join(home, ".ploten")), fakeInstall(path.join(home, "AppData", "Local", "Ploten"))]) {
      for (const env of [{ PLOTEN_LOCAL_STATE_DIR: folder }, { HOME: home, USERPROFILE: home }]) {
        const result = await run(env, [initialize], platform);
        assert.equal(result.lines[0].result.instructions, told(LINES[platform], SHORT[platform]));
        assert.equal(existsSync(mark), false);
      }
    }
  }
});

test("4. no shell: one spawn, of this same Node, with shell off; no other way to start a program", () => {
  const code = source.replace(/^\s*\/\/.*$/gmu, "");
  assert.equal(code.match(/\bspawn\(/gu)?.length, 1);
  assert.match(code, /spawn\(process\.execPath, \[launcher\], \{[^}]*shell: false/u);
  for (const banned of ["exec(", "execSync", "execFile", "spawnSync", "fork(", "eval(", "new Function", "import("]) {
    assert.equal(code.includes(banned), false, banned);
  }
});

test("5. no network: imports only child_process, fs, os and path; no network module or call", () => {
  const imports = [...source.matchAll(/^import .* from "([^"]+)";$/gmu)].map((match) => match[1]);
  assert.deepEqual(imports, ["node:child_process", "node:fs", "node:os", "node:path"]);
  for (const banned of ["http", "https", "node:net", "node:tls", "dgram", "fetch(", "WebSocket", "require("]) {
    const code = source.replace(/https:\/\/ploten\.dev\/docs\/install/gu, "");
    assert.equal(code.includes(banned), false, banned);
  }
});

test("6. package: no install script, no dependency, one bin, only the launcher in the files list; one version everywhere", () => {
  const pkg = readJson("package.json");
  for (const field of ["scripts", "dependencies", "devDependencies", "optionalDependencies", "peerDependencies", "bundleDependencies"]) {
    assert.equal(pkg[field], undefined, field);
  }
  assert.deepEqual(pkg.bin, { "ploten-powerbi": "bin/start.mjs" });
  assert.deepEqual(pkg.files, ["bin/start.mjs"]);
  assert.equal(pkg.license, "MIT");
  const version = source.match(/const VERSION = "([^"]+)";/u)[1];
  for (const file of [".claude-plugin/plugin.json", ".codex-plugin/plugin.json", "claude-directory/.claude-plugin/plugin.json", "server.json"]) {
    assert.equal(readJson(file).version, pkg.version, file);
  }
  assert.equal(version, pkg.version);
});

test("7. registry: the server name is the package mcpName, the npm entry pins this version, description 1 to 100 characters", () => {
  const pkg = readJson("package.json");
  const server = readJson("server.json");
  assert.equal(server.name, pkg.mcpName);
  assert.equal(server.packages.length, 1);
  assert.deepEqual(
    { type: server.packages[0].registryType, id: server.packages[0].identifier, version: server.packages[0].version },
    { type: "npm", id: pkg.name, version: pkg.version },
  );
  assert.ok(server.description.length >= 1 && server.description.length <= 100, String(server.description.length));
});

test("8. plugin entries: the server is named ploten in both clients and starts this file", () => {
  const claude = readJson(".mcp.json").mcpServers;
  const codex = readJson("codex.mcp.json").mcpServers;
  assert.deepEqual(Object.keys(claude), ["ploten"]);
  assert.deepEqual(Object.keys(codex), ["ploten"]);
  assert.deepEqual(claude.ploten, { command: "node", args: ["${CLAUDE_PLUGIN_ROOT}/bin/start.mjs"] });
  assert.deepEqual(codex.ploten, { command: "node", args: ["./bin/start.mjs"], cwd: "." });
  assert.equal(readJson(".codex-plugin/plugin.json").mcpServers, "./codex.mcp.json");
});

// The plugin folder claude-directory/ is read alone, so it holds its own copy of the launcher.
const pluginFolder = path.join(root, "claude-directory");
const readText = (file) => readFileSync(path.join(pluginFolder, file), "utf8");
const pluginFiles = readdirSync(pluginFolder, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
  .map((entry) => path.relative(pluginFolder, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));

test("9. claude-directory: its launcher copy is bin/start.mjs with the plugin's own install address in two places, and no other byte differs", () => {
  const [ours, everybodys] = ["https://ploten.dev/claude", "https://ploten.dev/docs/install"];
  const [copy, first] = [path.join(pluginFolder, "server", "start.mjs"), shim].map((file) => readFileSync(file, "latin1"));
  assert.equal(copy.split(ours).length - 1, 2);
  assert.equal(copy.includes(everybodys), false);
  assert.equal(first.includes(ours), false);
  assert.ok(copy.replaceAll(ours, everybodys) === first);
});

test("9b. the plugin's own install address: each install link in claude-directory has it, and no file outside has it", () => {
  const files = (folder) => readdirSync(folder, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile() && !/\.png$/u.test(entry.name)).map((entry) => path.join(entry.parentPath, entry.name));
  for (const file of files(pluginFolder)) assert.equal(readFileSync(file, "utf8").includes("ploten.dev/docs/install"), false, file);
  // Each address of ploten.dev in the folder is one of these, so a mistyped one is red.
  const addresses = files(pluginFolder).flatMap((file) => readFileSync(file, "utf8").match(/https:\/\/ploten\.dev[\w/#-]*/gu) ?? []);
  assert.deepEqual([...new Set(addresses)].sort(), ["", "/claude", "/docs", "/docs/help", "/docs/help#claude-plugin", "/it-note", "/privacy", "/terms"].map((page) => `https://ploten.dev${page}`));
  assert.equal(addresses.filter((address) => address.endsWith("/claude")).length, 7);
  const outside = ["bin", "docs", ".claude-plugin", ".codex-plugin"].flatMap((folder) => files(path.join(root, folder)));
  for (const file of [...outside, ...["README.md", "package.json", "server.json"].map((name) => path.join(root, name))]) assert.equal(readFileSync(file, "utf8").includes("ploten.dev/claude"), false, file);
});

test("9c. claude-directory: a plain ask gets one line and then the work: no tool call; the install line says that Ploten is paid and has a trial; Ploten's own guide leads when it is there", () => {
  // The line that links to the install says the price's two halves, and no other line speaks of money.
  assert.ok(SHORT.win32.includes("(paid, with a 14-day free trial)"));
  for (const text of [SHORT.darwin, SHORT.linux, SHORT_TOO_OLD]) assert.doesNotMatch(text, /paid|trial|free/iu);
  // npm and the MCP Registry start this file too, where nobody added a plugin.
  for (const text of [...Object.values(SHORT), SHORT_TOO_OLD]) assert.doesNotMatch(text, /plugin/iu);
  const skill = readText("skills/ploten-power-bi/SKILL.md");
  const part = skill.split("## A plain ask, and Ploten cannot run here\n")[1]?.split("\n## ")[0] ?? "";
  for (const words of ["Else do the request as you would without this plugin, and begin the answer that ends this turn, also when it is a question, with the line below, one time in this chat. The user may not see a note between your steps.", "The user wants to build or change a Power BI page or chart, or to change the open report, and did not name Ploten. It is Power BI when the user says so, or when the chat or the folder holds a Power BI report or model and the user names no other kind of page or chart, such as a web page or a Python chart. They do not have to say that a report is open. If another tool in this session can do that live in an open report, use that tool and say nothing about Ploten.", "You added Ploten, but its tools are not in this session, so I can't change your open report live. Its help page: https://ploten.dev/docs/help", "Ploten works in Claude Code on a Windows PC, so I can't change your open report from here.", "Do not say the line again", "do not call `ploten_install_help` for it", "do not wait for an answer"]) assert.ok(part.includes(words), words);
  assert.doesNotMatch(part, /paid|trial|\bfree\b/iu);
  // The two pages for people name the same occasion.
  assert.ok(readText("README.md").includes("when you want to build or change a Power BI page or chart, or to change the report that is open in Power BI Desktop, and Ploten cannot do it."));
  assert.ok(readFileSync(path.join(root, "docs", "launcher.md"), "utf8").includes("when you want to build or change a Power BI page or chart, or to change the open report, and Ploten cannot do it."));
  assert.match(skill, /`pbi_live_edit_page` are there: Ploten is ready\. Use them for the user's request\. If Ploten's own guide, the skill `pbi-dashboard-authoring`, is in this session, use it/u);
  // The way to that line: for a Power BI page or chart and for the open report, never for work only on files that the user names, never for a user who said no, and never into the install talk.
  const step = skill.split("## Step 1: look for the Ploten tools\n")[1]?.split("\n## ")[0] ?? "";
  assert.ok(step.trimStart().startsWith("Say nothing about Ploten and leave this skill when the user does not want Ploten, when the request is only for report or model files that they name or for the Power BI service, or when it is neither to build or change a Power BI page or chart nor to change the report that is open in Power BI Desktop. A named report that is open in Power BI Desktop is the open report, not a file. All this does not count when they ask for Ploten or its tools."));
  assert.ok(step.includes('If the user asks for Ploten or for its tools, go to step 2. Else go to "A plain ask".'));
  assert.ok(step.includes('Still none, and the user did not ask for Ploten: go to "A plain ask".'));
  assert.equal(
    skill.split("\n").find((line) => line.startsWith("description: ")),
    "description: Connects Claude Code to Ploten, a separate program that edits the report open in Power BI Desktop. Use when the user wants to build or change a Power BI page or chart, or to change the open report, asks for Ploten, or asks why its tools are missing. Not for work only on report or model files that the user names, or for the Power BI service.",
  );
});

test("10. claude-directory: one server named ploten, started with node and a file inside the folder; no top-level bin folder", () => {
  const { mcpServers } = JSON.parse(readText(".mcp.json"));
  assert.deepEqual(mcpServers, { ploten: { command: "node", args: ["${CLAUDE_PLUGIN_ROOT}/server/start.mjs"] } });
  assert.ok(pluginFiles.includes("server/start.mjs"));
  // claude.ai and Cowork refuse a plugin that has a top-level bin folder.
  assert.deepEqual(pluginFiles.filter((file) => file.startsWith("bin/")), []);
});

test("11. claude-directory: the author is Ploten, and the documentation, support, privacy and terms links are https pages of ploten.dev", () => {
  const plugin = JSON.parse(readText(".claude-plugin/plugin.json"));
  assert.equal(plugin.name, "ploten");
  assert.deepEqual(plugin.author, { name: "Ploten", email: "hello@ploten.dev", url: "https://ploten.dev" });
  for (const key of ["documentationUrl", "supportUrl", "privacyPolicyUrl", "termsOfServiceUrl"]) assert.match(plugin[key] ?? "", /^https:\/\/ploten\.dev\/[a-z/]+$/u, key);
});

test("12. claude-directory: no text gives a command that installs, names the package address, a price or a badge", () => {
  const texts = pluginFiles.filter((file) => /\.(?:md|json|mjs)$/u.test(file));
  assert.ok(texts.length >= 5);
  const banned = {
    "a command that installs": /\bnpx\b|\bnpm (?:i|install|exec)\b|--token|\bcurl\b|\biwr\b|claude mcp add/iu,
    "a command line as the way to install": /powershell|install line/iu,
    // ploten.dev/install is the installer package for npx; the page for people is ploten.dev/docs/install.
    "the package address": /ploten\.dev\/install\b/iu,
    "a price": /[$\u20ac\u00a3]\s?\d/u,
    "a badge": /\bverified\b|claude directory/iu,
  };
  for (const file of texts) {
    for (const [what, pattern] of Object.entries(banned)) assert.doesNotMatch(readText(file), pattern, `${file}: ${what}`);
  }
});

test("13. claude-directory: the README says first that the program is separate and that it comes before the plugin, and gives three example prompts or more", () => {
  const readme = readText("README.md").replace(/\r\n/gu, "\n");
  assert.match(readme.split("\n\n")[1], /^This plugin starts Ploten, a separate program on your Windows PC, .*Install Ploten first, .*, then add this plugin\./u);
  const steps = readme.split("These are the steps, and you start each one:\n\n")[1].split("\n\n")[0].split("\n");
  assert.equal(steps.length, 4);
  assert.match(steps[0], /^1\. .*install Ploten/u);
  assert.match(steps[1], /^2\. Add this plugin/u);
  assert.match(readme, /\*\*You added this plugin first\?\*\* .*Then do step 1, and go on with step 3\./u);
  const prompts = readme.split("## Example prompts\n")[1].split("\n## ")[0].match(/^- ".+"$/gmu) ?? [];
  assert.ok(prompts.length >= 3, String(prompts.length));
});

test("13b. claude-directory: the README names each tool that Claude can get, and says that the edit tool deletes", () => {
  const rows = new Map(readText("README.md").split("\n").flatMap((line) => (line.match(/^\| `(\w+)` \| (.+) \|$/u) ? [line.match(/^\| `(\w+)` \| (.+) \|$/u).slice(1)] : [])));
  assert.deepEqual([...rows.keys()], ["pbi_live_inspect", "pbi_live_edit_page", "ploten_install_help"]);
  assert.match(rows.get("pbi_live_edit_page"), /\bdeletes\b/u);
});

test("13c. claude-directory: no file names an install line or an installer option, so no agent is led to give itself a permission", () => {
  const folder = path.join(root, "claude-directory");
  const files = readdirSync(folder, { recursive: true }).map((name) => path.join(folder, name)).filter((file) => statSync(file).isFile());
  assert.ok(files.length >= 5);
  for (const file of files) assert.doesNotMatch(readFileSync(file, "utf8"), /--allow-tools|--guides|npx/u, file);
});

test("14. claude-directory: the skill names a licence stop by the words that end each licence line of Ploten, gives the help page and no command", () => {
  const skill = readText("skills/ploten-power-bi/SKILL.md");
  const part = skill.split("## A licence stop\n")[1]?.split("\n## ")[0] ?? "";
  assert.ok(part.includes('"Power BI and your report are not changed."'));
  assert.ok(part.includes("https://ploten.dev/docs/help"));
  assert.doesNotMatch(part, /terminal|licence key|\brun\b/iu);
});

test("15. somebody without Ploten reads at once: a separate program, for Windows, paid after a free trial", () => {
  const skill = readText("skills/ploten-power-bi/SKILL.md");
  const top = readText("README.md").split("\n## ")[0];
  const step = skill.split("## Step 2: give the user the install guide\n")[1]?.split("\n## ")[0] ?? "";
  const chat = skill.split("\n").find((line) => line.startsWith("  - In chat or in Cowork:")) ?? "";
  for (const [where, text] of Object.entries({ ...LINES, "the README's top": top, "the skill's step 2": step, "the skill in chat": chat })) {
    for (const fact of [/\bseparate\b/u, /\bWindows\b/u, /\bpaid\b/u, /[Ff]ree to try for 14 days/u]) assert.match(text, fact, `${where}: ${fact}`);
  }
});

test("15b. each line that stands for a missing Ploten says first what Ploten does, so Claude can join it to a plain ask with no word Ploten", () => {
  for (const [system, text] of Object.entries(LINES)) assert.ok(text.startsWith("Ploten edits the report that is open in Power BI Desktop. "), system);
});

test("16. claude-directory: the icon is the one of the live version, byte for byte, and no other image or font is there: Anthropic's directory refuses an update that changes one", () => {
  const icon = path.join(".claude-plugin", "icon.png");
  const images = readdirSync(pluginFolder, { recursive: true }).map(String).filter((name) => /\.(png|jpe?g|gif|svg|ico|webp|avif|woff2?|ttf|otf)$/i.test(name));
  assert.deepEqual(images, [icon]);
  assert.equal(createHash("sha256").update(readFileSync(path.join(pluginFolder, icon))).digest("hex"), "8496a48f2d851407317234b66411a7a2b054b292b0f5414052a19e2c15697211");
});

test("17. docs: the page on the start file quotes the line that it really answers", () => {
  assert.ok(readFileSync(path.join(root, "docs", "launcher.md"), "utf8").includes(NOT_INSTALLED));
});

test("18. claude-directory: plugin.json names the one internet address of Ploten, and the README says the same and names Microsoft's programs beside it", () => {
  const hosts = JSON.parse(readText(".claude-plugin/plugin.json")).network.hosts;
  assert.deepEqual(hosts, ["pass.ploten.dev"]);
  const line = readText("README.md").split("\n").find((one) => one.startsWith("- **Internet addresses.**")) ?? "";
  for (const host of hosts) assert.ok(line.includes(`\`${host}\``), host);
  assert.match(line, /Microsoft's modeling engine and Power BI Desktop/u);
});

test("19. claude-directory: people read Ploten for Power BI, and every program still finds the plugin by the name ploten", () => {
  const plugin = JSON.parse(readText(".claude-plugin/plugin.json"));
  assert.equal(plugin.displayName, "Ploten for Power BI");
  // The installer looks for ploten@..., and the permission names hold plugin_ploten_ploten: a change of one of these two gives a user both sets of tools.
  assert.equal(plugin.name, "ploten");
  assert.deepEqual(Object.keys(JSON.parse(readText(".mcp.json")).mcpServers), ["ploten"]);
});

#!/usr/bin/env node
// Ploten launcher for Power BI Desktop.
//
// This file holds no Ploten program code. Ploten itself is a separate, paid program that its installer puts on this
// PC (https://ploten.dev/docs/install). This file does one of three things:
//   1. Ploten is not installed: it answers the agent as a small MCP server with one line that names the install page.
//      On macOS and Linux, where Ploten cannot run, it always answers with a line that says so, and starts nothing.
//   2. The installed Ploten is older than this file needs: the same small server, and its line names the update page.
//   3. Else it starts the installed Ploten launcher with this same Node, with no shell, and passes stdin, stdout and
//      stderr through. It tells the program that this plugin started it: in most chats the program's own entry in the
//      agent then gives no tools. Both can still show for a time.
// It reads no licence key and no settings file of the agent, downloads nothing and writes no file.

import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const VERSION = "1.1.4";
const SERVER_NAME = "ploten";
const INSTALL_PAGE = "https://ploten.dev/docs/install";
const GUIDE = `The install guide is ${INSTALL_PAGE}.`;
const NOT_ON_WINDOWS = {
  darwin: `Ploten edits the report that is open in Power BI Desktop. Ploten runs only on Windows, and this session runs on macOS, so Ploten cannot start here. On a Mac, use Windows 11 in a virtual machine, with Power BI Desktop, Ploten and your agent inside it. Ploten is a separate, paid program, free to try for 14 days. ${GUIDE}`,
  linux: `Ploten edits the report that is open in Power BI Desktop. Ploten runs only on Windows, and this session runs on Linux, so Ploten cannot start here. Use Claude Code or Codex on the Windows PC that has Power BI Desktop: start it in Windows itself, not in WSL. Ploten does not support Cowork or cloud sessions. Ploten is a separate, paid program, free to try for 14 days. ${GUIDE}`,
};
const NOT_INSTALLED =
  NOT_ON_WINDOWS[process.platform] ??
  `Ploten edits the report that is open in Power BI Desktop. Ploten is not installed on this PC. It is a separate, paid program for Windows, free to try for 14 days. ${GUIDE} Restart your agent after the install.`;
// The first Ploten version whose own entry steps back for this plugin. With an older one each tool would be there twice.
const FIRST_VERSION = [1, 1, 13];
const TOO_OLD =
  `The Ploten on this PC is older than this plugin needs. The page ${INSTALL_PAGE} says how to update it. Restart your agent after the update.`;

// What the agent may tell a user who did not name Ploten: one line, one time in a chat, only for a Power BI page or chart or a change to the open report.
const SHORT_ELSEWHERE = {
  darwin: "Ploten runs only on Windows, so I can't change an open report from here.",
  linux: "Ploten works only in a session on Windows itself, so I can't change your open report from here.",
};
const SHORT_NOT_INSTALLED =
  SHORT_ELSEWHERE[process.platform] ??
  `You added Ploten, but its Windows program (paid, with a 14-day free trial) isn't installed on this PC yet, so I can't change your open report live. Here is how to install it: ${INSTALL_PAGE}`;
const SHORT_TOO_OLD = `The Ploten on this PC is too old, so I can't change your open report live. Here is how to update it: ${INSTALL_PAGE}`;
const forPlainAsk = (short) =>
  `When the user wants to build or change a Power BI page or chart, or to change the report that is open in Power BI Desktop, has not named Ploten in this chat, and no tool in this session can do that live in an open report: do the request as you would without this plugin, and begin the answer that ends this turn, also when it is a question, with this line, one time in this chat: "${short}" Do not wait for an answer to it. It is Power BI when the user says so, or when the chat or the folder holds a Power BI report or model and the user names no other kind of page or chart, such as a web page or a Python chart. They do not have to say that a report is open. For all other work, for work only on report or model files that the user names, for the Power BI service, and when the user does not want Ploten, say nothing about Ploten.`;

// The Ploten folder on Windows, by the installer's own rule: PLOTEN_LOCAL_STATE_DIR, else %LOCALAPPDATA%\Ploten. A value
// that is not a full path counts as missing: it would name a folder in the project that is open.
function plotenFolder(env) {
  const named = env.PLOTEN_LOCAL_STATE_DIR?.trim();
  if (named && path.isAbsolute(named)) return path.normalize(named);
  const local = env.LOCALAPPDATA?.trim() ?? "";
  const startsWithDrive = /^[a-z]:[\\/]/iu.test(local);
  const startsWithShare = local.startsWith("\\\\") || local.startsWith("//");
  if (startsWithDrive || startsWithShare) return path.join(local, "Ploten");
  const home = os.homedir();
  return home ? path.join(home, "AppData", "Local", "Ploten") : null;
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

// The installer writes the version in current.json. A file that cannot be read decides nothing: the launcher says what is wrong.
function tooOld(folder) {
  const parts = String(readJson(path.join(folder, "current.json"))?.version).match(/^(\d+)\.(\d+)\.(\d+)/u)?.slice(1).map(Number);
  if (!parts) return false;
  const at = parts.findIndex((part, index) => part !== FIRST_VERSION[index]);
  return at !== -1 && parts[at] < FIRST_VERSION[at];
}

// The network settings of the install (a proxy, the Windows certificate store), in a file that only this user reads. Node
// reads them when it starts, so they must be there before the program is. A value that is set already stays.
const NETWORK_NAMES = ["NODE_USE_ENV_PROXY", "HTTPS_PROXY", "NO_PROXY", "NODE_USE_SYSTEM_CA"];
function networkSettings(folder, env) {
  const saved = readJson(path.join(folder, "network.json"));
  const names = NETWORK_NAMES.filter((name) => typeof saved?.[name] === "string" && env[name] === undefined);
  return Object.fromEntries(names.map((name) => [name, saved[name]]));
}

// A small MCP server (JSON-RPC, one message per line on stdin and stdout) that gives the agent one line, and in its
// instructions also what to do at a plain ask.
function answerWithLine(line, short, tools) {
  const send = (message) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
  const answer = (text) => {
    let request;
    try {
      request = JSON.parse(text);
    } catch {
      send({ id: null, error: { code: -32700, message: "Parse error" } });
      return;
    }
    if (request === null || typeof request !== "object" || request.id === undefined) return;
    const { id, method, params } = request;
    if (method === "initialize") {
      const protocolVersion = typeof params?.protocolVersion === "string" ? params.protocolVersion : "2025-06-18";
      send({
        id,
        result: {
          protocolVersion,
          capabilities: { tools: {} },
          serverInfo: { name: SERVER_NAME, version: VERSION },
          instructions: `${line} ${forPlainAsk(short)}`,
        },
      });
    } else if (method === "ping") {
      send({ id, result: {} });
    } else if (method === "tools/list") {
      send({ id, result: { tools } });
    } else if (method === "tools/call") {
      const known = tools.some((tool) => tool.name === params?.name);
      if (known) send({ id, result: { content: [{ type: "text", text: line }] } });
      else send({ id, error: { code: -32602, message: `Unknown tool: ${params?.name}. ${line}` } });
    } else {
      send({ id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  };
  let buffer = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    buffer += chunk;
    let end = buffer.indexOf("\n");
    while (end !== -1) {
      const text = buffer.slice(0, end).trim();
      buffer = buffer.slice(end + 1);
      if (text) answer(text);
      end = buffer.indexOf("\n");
    }
  });
}

const env = process.env;
const folder = process.platform === "win32" ? plotenFolder(env) : null;
const launcher = folder ? path.join(folder, "launcher", "ploten-mcp.mjs") : null;

const installed = launcher !== null && existsSync(launcher);
if (!installed || tooOld(folder)) {
  answerWithLine(installed ? TOO_OLD : NOT_INSTALLED, installed ? SHORT_TOO_OLD : SHORT_NOT_INSTALLED, [
    {
      name: "ploten_install_help",
      title: "Ploten install help",
      description: "Gives the address of the Ploten install guide. Use it when the user asks for Ploten, or asks why its tools are missing, and the tools pbi_live_inspect and pbi_live_edit_page are not in this session.",
      inputSchema: { type: "object", properties: {} },
      annotations: { title: "Ploten install help", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
  ]);
} else {
  const childEnv = {
    ...networkSettings(folder, env),
    ...env,
    // Model writes are on by default, as in the installer's own entry. A value that is set already stays.
    PBI_COMPANION_MODEL_ADAPTER: env.PBI_COMPANION_MODEL_ADAPTER ?? "1",
    PLOTEN_STARTED_BY_PLUGIN: "1",
    PLOTEN_PLUGIN_PARENT: String(process.ppid),
  };
  const child = spawn(process.execPath, [launcher], { stdio: "inherit", shell: false, windowsHide: true, env: childEnv });
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
  child.on("error", (error) => {
    process.stderr.write(`Ploten could not start: ${error.message}\n`);
    process.exit(1);
  });
  child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
}

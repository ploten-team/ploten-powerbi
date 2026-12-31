# The launcher in this repository

This page describes the code in this repository. For what Ploten does with your report, read the [README](../README.md).

This repository holds a launcher of about 150 lines, not Ploten itself. Ploten is a separate, paid program. Its installer puts it on your PC, in `%LOCALAPPDATA%\Ploten`.

## What the launcher does

The launcher is [`bin/start.mjs`](../bin/start.mjs). The plugin folder [`claude-directory/`](../claude-directory/README.md) holds the same file as `server/start.mjs`; only the address of the install guide is another one there. When your agent starts it, it does one of three things:

1. Ploten is not installed. The launcher answers your agent with one line: "Ploten edits the report that is open in Power BI Desktop. Ploten is not installed on this PC. It is a separate, paid program for Windows, free to try for 14 days. The install guide is https://ploten.dev/docs/install. Restart your agent after the install." It gives one tool that returns the same line. It also asks your agent to tell you one time in a chat, in one short line, when you want to build or change a Power BI page or chart, or to change the open report, and Ploten cannot do it. On macOS and Linux the launcher always answers with a line that says that Ploten runs only on Windows, and starts nothing.
2. An older Ploten is installed (before 1.1.13). The launcher starts nothing, and its line gives the page that explains the update. That short line then names the update.
3. Ploten is installed. The launcher starts `%LOCALAPPDATA%\Ploten\launcher\ploten-mcp.mjs` with the same Node, with no shell, and passes stdin and stdout through. That file is the installer's own launcher. It starts the Ploten version that the installer set.

If your agent also has the installer's own entry `ploten`, in most chats that entry steps back while the plugin runs.

## What it reads and writes

The launcher has no dependencies and no install script. It reads no licence key and no settings of your agent, downloads nothing and writes no file. It reads in the Ploten folder only: if the installed launcher is there, the installed version (`current.json`), and the network settings of the install (`network.json`: a proxy, the Windows certificate store).

## The values it sets

The launcher tells the program that the plugin started it (`PLOTEN_STARTED_BY_PLUGIN`, `PLOTEN_PLUGIN_PARENT`), passes the network settings of the install when your environment does not set them, and sets one more value: `PBI_COMPANION_MODEL_ADAPTER=1`, which turns on changes to the data model (as the installer's own entry does). It sets it only when your environment does not set it. Model changes also need Microsoft's modeling engine, which the installer downloads only after you accept Microsoft's terms. When it is installed, Ploten starts it with each session. Its terms say that it may collect information about you and your use of it and send it to Microsoft. Without that engine, Ploten makes no model change.

## The install path

1. Start the free trial at [ploten.dev](https://ploten.dev). The install line with your key is on the page after checkout and in the key email.
2. Follow the [install guide](https://ploten.dev/docs/install): run the install line in PowerShell, answer its questions, then restart Power BI Desktop and your agent. The installer also asks to turn on the Power BI setting. On many PCs Windows locks that setting, and an administrator approves it once.
3. Add the plugin, with the commands in the [README](../README.md#install).
4. Open your report's .pbip file in Power BI Desktop, and start your agent in the folder that holds it.

The plugin starts the Ploten that you installed. The installer can add an entry of its own that starts it too. One of the two is enough. With both, the installer's entry steps back in most chats. If you remove the plugin, the [help page](https://ploten.dev/docs/help#claude-plugin) says how to go on using Ploten.

## npm

The entry in the official MCP Registry points at the npm package [`@ploten/ploten-powerbi`](https://www.npmjs.com/package/@ploten/ploten-powerbi). It holds a launcher of this repository, in the version that npm shows, and nothing else.

The npm package and the MCP Registry entry show the launcher's version, not Ploten's. Ploten's own versions are in the [changelog](https://ploten.dev/changelog).

## For reviewers

Mail hello@ploten.dev for a test key, a sample report and a one-page guide. The whole path: a key, the install line on a Windows PC with Power BI Desktop, the plugin, a restart, then a request to the agent in the folder of a .pbip report. The launcher in this repository starts the installed program. It never holds that program.

More on what the installer puts on a PC, the one Power BI setting, and the addresses Ploten connects to: [notes for IT](https://ploten.dev/it-note).

## Licence

The launcher in this repository: MIT, see [LICENSE](../LICENSE). Ploten's terms: https://ploten.dev/terms

Ploten is independent and not affiliated with Microsoft or Anthropic. It is not related to Plotly.

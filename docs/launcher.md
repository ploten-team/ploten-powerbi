# The launcher in this repository

This page describes the code in this repository. For what Ploten does with your report, read the [README](../README.md).

This repository holds a launcher of about 140 lines, not Ploten itself. Ploten is a separate, paid program. Its installer puts it on your PC, in `%LOCALAPPDATA%\Ploten`.

## What the launcher does

The launcher is [`bin/start.mjs`](../bin/start.mjs). When your agent starts it, it does one of three things:

1. Ploten is not installed. The launcher answers your agent with one line: "Ploten is not installed on this PC. Install it from https://ploten.dev/install, then restart your agent." It gives one tool that returns the same line.
2. Ploten is installed. The launcher starts `%LOCALAPPDATA%\Ploten\launcher\ploten-mcp.mjs` with the same Node, with no shell, and passes stdin and stdout through. That file is the installer's own launcher. It starts the Ploten version that the installer set.
3. Claude Code already starts Ploten from the installer's own entry `ploten`. The launcher then gives no tools, so your agent does not see each Power BI tool twice.

## What it reads and writes

The launcher has no dependencies and no install script. It reads no licence key, downloads nothing and writes no file. It reads two places only: the Ploten folder, to see if the launcher file is there, and Claude Code's settings file (`.claude.json`, or the older `.config.json` when that file has text), to see if the entry `ploten` is there.

## The one value it sets

The launcher sets one value for the program that it starts: `PBI_COMPANION_MODEL_ADAPTER=1`, which turns on changes to the data model (as the installer's own entry does). It sets it only when your environment does not set it. If you installed Ploten with `--no-model-writes`, set the Windows user variable `PBI_COMPANION_MODEL_ADAPTER` to `0` and restart your agent: Ploten makes model changes only when the value is `1`.

## The install path

1. Start the free trial at [ploten.dev](https://ploten.dev). The install line with your key is on the page after checkout and in the key email.
2. Follow the [install guide](https://ploten.dev/docs/install): run the install line in PowerShell, answer its questions, then restart Power BI Desktop and your agent. The installer also asks to turn on the Power BI setting.
3. Open your report's .pbip file in Power BI Desktop, and start your agent in the folder that holds it.

After step 2 you do not need this plugin. Add it if you found Ploten here and want your agent to show the install step, or if your team adds plugins from a marketplace. The plugin commands are in the [README](../README.md#install).

In Codex, the installer's own entry `ploten` comes first, so Codex starts Ploten once.

## npm

The entry in the official MCP Registry points at the npm package [`@ploten/ploten-powerbi`](https://www.npmjs.com/package/@ploten/ploten-powerbi). It holds the same launcher and nothing else.

The npm package and the MCP Registry entry show the launcher's version, not Ploten's. Ploten's own versions are in the [changelog](https://ploten.dev/changelog).

## For reviewers

The whole path: a 14-day trial key from ploten.dev, the install line on a Windows PC with Power BI Desktop, a restart, then a request to the agent in the folder of a .pbip report. The launcher in this repository starts the installed program. It never holds that program.

What the installer puts on a PC, the one Power BI setting, and the addresses Ploten connects to: [notes for IT](https://ploten.dev/it-note).

## Licence

The launcher in this repository: MIT, see [LICENSE](../LICENSE). Ploten's terms: https://ploten.dev/terms

Ploten is independent and not affiliated with Microsoft. It is not related to Plotly.

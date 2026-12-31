# Ploten: Power BI MCP server for report pages and visuals

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-ploten-team-ploten-powerbi-b48c49df/badge.svg)](https://www.tensorblock.co/mcp/servers/github-ploten-team-ploten-powerbi-b48c49df)

Ploten is a Power BI MCP server that creates and edits report pages and visuals in the report you have open in Power BI Desktop, with Claude Code or Codex.

You ask in your own words, and the change happens live on the canvas as your agent works. Its edits go to the open report, not to its files. Your unsaved work stays. You can move things by hand, then ask your agent for the next step.

Paid, free to try for 14 days. [Install guide](https://ploten.dev/docs/install) · [What to ask](https://ploten.dev/docs/use) · [ploten.dev](https://ploten.dev)

## What your agent can do with Ploten

**Pages**

- Build a page or a dashboard from a plain request. Your agent reads your model, so you paste no table names.
- Add a sidebar with a page navigator to every page, and fit the charts around it.
- Copy a page under a new name, or delete a page you name.
- Add bookmarks with buttons.

**Visuals**

- Make bar, column, line, area, pie, donut and scatter charts, KPI cards, tables, slicers, buttons, text boxes and shapes.
- Change what exists: fields, colors, settings, chart type, size and position. Delete a visual you name.
- Set how one visual acts on another: filter, highlight or nothing (Edit interactions).
- Build KPI cards with small trend lines, in one group.

**Layout**

- Put new visuals in the free space of a page, and make room on a full page.
- Resize and rearrange visuals. Your agent adjusts the layout to fit.
- Group visuals into a card with a title, border and padding, and move it as one.

**Formatting and themes**

- Style every new visual from a design system you can change, or from a brand file for each client.
- Switch between light and dark themes, or load a brand theme file.
- Color values by rules. Ask for a color by name: say blue-9 and you get that exact shade.

**Filters and slicers**

- Add slicers, and sync a slicer across pages.
- Filter a visual to the top 5 or the bottom 10 by a measure, or to a moving period such as the last 13 months.
- Add a filter to a visual. A filter that Power BI cannot draw is refused before anything changes, and the answer gives the step that makes it work.

**Measures and the data model**

- Write a DAX measure, check it with Power BI, then build the visual that uses it.
- Add calculated columns, tables, relationships, field parameters and what-if parameters.
- Add a date table with month, quarter and year to date measures.
- Model changes go through Microsoft's Power BI Authoring MCP server, which is optional. Without it, pages, visuals, layout, formatting and themes all work.

**Undo and saving**

- Ctrl+Z takes back changes on a page, newest first, and your earlier edits stay. It cannot take back a change to the data model, or a step made before one.
- Your report is not written to disk until you save in Power BI Desktop. Ploten never saves for you.

The full list, with the limits: [Create and edit report pages and visuals](docs/report-authoring.md).

## Example asks

- "Build an overview page with revenue, orders and average order, and revenue by month."
- "Make the left charts wider to fill the gap."
- "Add a year-to-date revenue measure and a card that shows it."
- "Color the bars green above target and red below."
- "Sync the region slicer across every page."
- "Add a sidebar to every page with a page navigator. Fit the charts around it."
- "Use slate for the base UI and a blue theme for the charts."
- "Why did revenue drop in March?"

## What you need

- Windows 10 or 11, on x64 or ARM. On a Mac: Windows 11 in a virtual machine, with Power BI Desktop and Ploten inside it.
- Power BI Desktop, June 2026 or later.
- Node.js 22 or later.
- Claude Code, the Claude desktop app (its Code tab) or Codex, with your own account. Not Cursor or VS Code yet.
- A report saved as a Power BI project (PBIP). A .pbix file: save it as a project first.
- An administrator, once, on many PCs: Windows often locks the one Power BI setting that Ploten needs.

Tested with Windows and Power BI Desktop in English. Other languages are not tested yet.

Ploten runs on your PC. It sends no report content, data or model to Ploten. Your agent sends what it reads, data values and pictures of the page included, to its AI provider, and that provider's terms apply.

## Install

1. Start the free trial at [ploten.dev](https://ploten.dev).
2. Install Ploten with the [install guide](https://ploten.dev/docs/install). The installer adds an entry of its own to Claude Code, and it asks before it adds its guides, a permission rule for its tools and a note in Claude's instructions.
3. Claude Code: add the plugin with the two lines below, and start Claude Code again.
4. Open your report's .pbip file in Power BI Desktop, and start your agent in the folder that holds it.

The plugin starts the Ploten that you installed. The installer can add an entry of its own that starts it too. One of the two is enough. With both, the installer's entry steps back in most chats. If you remove the plugin, the [help page](https://ploten.dev/docs/help#claude-plugin) says how to go on using Ploten.

Claude Code:

```
/plugin marketplace add ploten-team/ploten-powerbi
/plugin install ploten@ploten
```

On Windows, Claude Code needs [Git for Windows](https://git-scm.com/downloads/win) to add the plugin from GitHub. Ploten itself does not need it.

To update the plugin in Claude Code, update Ploten first, with the [install guide](https://ploten.dev/docs/install#update). Then run these two lines in a terminal, and start Claude Code again:

```
claude plugin marketplace update ploten
claude plugin update ploten@ploten
```

Claude Code can then ask before it uses a Ploten tool. The [help page](https://ploten.dev/docs/help#claude-plugin) says what you can do about that.

Codex:

```
codex plugin marketplace add ploten-team/ploten-powerbi
codex plugin add ploten@ploten
```

## Documents

- [Create and edit Power BI report pages and visuals with an AI agent](docs/report-authoring.md): supported areas, a typical flow and the limits.
- [Change the open report, with no save and reload](docs/live-editing.md): unsaved work, undo, and how the file route differs.
- [Claude Code and Codex with Power BI Desktop](docs/claude-code-and-codex.md): which apps work, and how you start each one.
- [Power BI MCP servers compared](docs/power-bi-mcp-servers-compared.md): which tools build report pages, and what each one changes.
- [The launcher in this repository](docs/launcher.md): what it does, what it reads, and notes for reviewers.

## What this repository is

This repository holds documents, a launcher of about 150 lines, and a plugin for Claude Code and Codex.
It does not hold Ploten itself. Ploten is a separate, paid program that its installer puts on your PC.
What the launcher does, and what it reads: [docs/launcher.md](docs/launcher.md).

## Licence

The launcher in this repository: MIT, see [LICENSE](LICENSE). Ploten itself is not open source. Its terms: https://ploten.dev/terms

Ploten is independent and not affiliated with Microsoft or Anthropic. It is not related to Plotly.

Contact, also for a security problem: hello@ploten.dev

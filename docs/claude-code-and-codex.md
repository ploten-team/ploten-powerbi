# Use Claude Code or Codex with Power BI Desktop

Claude Code and Codex work with Power BI Desktop through an MCP server on your PC. Microsoft's Power BI Authoring MCP server gives them the data model. Ploten gives them the report you have open: pages, visuals, layout, formatting and themes.

Your agent stays in its own window. You type an ask there, and the page changes on the canvas in Power BI Desktop.

## Which apps work

| App | Works with Ploten |
|---|---|
| Claude Code | Yes |
| Claude desktop app, Code tab | Yes, in a session that runs on this PC (Local, not Cloud) |
| Claude desktop app, Chat | Not supported |
| Codex CLI | Yes |
| Codex app | Yes |
| Cursor | Not yet |
| VS Code | Not yet |

One install covers Claude Code and Codex on the same PC, and every report folder on it. Ploten does not include the agent. You use your own account.

## Before you start

1. Save your report as a Power BI project (.pbip). A .pbix file: save it as a project first.
2. Install your app and open it once.
3. Follow the [install guide](https://ploten.dev/docs/install). Then restart Power BI Desktop and your agent.

## Claude Code

1. Open the report's .pbip file in Power BI Desktop.
2. In File Explorer, right-click the folder that holds the .pbip file and choose Open in Terminal. On Windows 10: Shift + right-click, Open PowerShell window here.
3. Type `claude` and press Enter.
4. Ask for what you want, for example:

> Build an overview page with revenue, orders and average order, and revenue by month.

## Claude desktop app

1. Open the report's .pbip file in Power BI Desktop.
2. In the Claude app, open the Code tab and choose the folder that holds the .pbip file.
3. By the prompt box, choose Local, not Cloud, so the session runs on this PC.
4. Ask for what you want.

## Codex

1. Open the report's .pbip file in Power BI Desktop.
2. In the Codex app, open the folder that holds the .pbip file. Or right-click that folder in File Explorer, choose Open in Terminal, type `codex` and press Enter.
3. Ask for what you want, for example:

> Add a year-to-date revenue measure and a card that shows it.

## What each part does

| Part | Its job |
|---|---|
| Claude Code or Codex | Reads your request, decides what to do, and tells you what it did |
| Ploten | Reads and changes the open report: pages, visuals, layout, formatting and themes |
| Microsoft's Power BI Authoring MCP server (optional) | Changes the data model: measures, columns, tables and relationships |
| Power BI Desktop | Shows the report, keeps the undo list, and saves when you save |

When you install Ploten, you can also accept Microsoft's terms for its modeling engine. Then one ask can add a measure and the visual that uses it. Without the engine, pages, visuals, layout, formatting and themes all work, and a model change stops and says why.

## If you only change the data model

You do not need Ploten for that. Microsoft's [Power BI Authoring MCP server](https://learn.microsoft.com/en-us/power-bi/developer/mcp/power-bi-authoring-mcp) works with Claude Code, Codex and other apps. SQLBI keeps setup guides for [AI tools with Power BI Desktop](https://docs.sqlbi.com/ai/tools/).

## Good to know

- Your agent reads names, formulas and data from your report and its model, and pictures of the page. It sends them to its AI provider under your own plan's terms. On a work PC, ask IT first: [notes for IT](https://ploten.dev/it-note).
- Ploten runs on your PC and sends us nothing from your reports.
- You can change the report by hand between asks, without saving first. See [Change the open report, with no save and reload](live-editing.md).
- Something does not work? See [Help](https://ploten.dev/docs/help), or mail hello@ploten.dev.

## Start

Free to try for 14 days. [Install guide](https://ploten.dev/docs/install) · [What to ask](https://ploten.dev/docs/use)

See also: [Create and edit report pages and visuals](report-authoring.md) · [Power BI MCP servers compared](power-bi-mcp-servers-compared.md) · [Back to the README](../README.md)

Ploten is independent and not affiliated with Microsoft or Anthropic. It is not related to Plotly.

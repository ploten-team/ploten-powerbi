# Change the Power BI report you have open, with no save and reload

An AI agent can reach a Power BI report in two ways: through the report's files, or through the report that is open in Power BI Desktop. Microsoft's Power BI Report skill takes the first way. Ploten takes the second: Claude Code or Codex changes the open report, and your unsaved work stays.

## Way 1: through the report's files

A Power BI project (PBIP) stores the report as text files, in the PBIR format. An agent can edit those files.

Microsoft documents this route. Its [Power BI Report skill](https://learn.microsoft.com/en-us/power-bi/developer/agentic/power-bi-report-skill-overview), part of [Skills for Fabric](https://github.com/microsoft/skills-for-fabric), lets an AI coding agent create and change pages, visuals, slicers, filters, bookmarks, formatting and themes in the PBIR files. Several open-source tools on GitHub take the same route.

How it works:

- You save in Power BI Desktop before the agent starts. In Microsoft's words, "The PBIR files on disk are the source of truth for local authoring."
- The agent edits the files.
- Power BI Desktop shows the result after it reloads the files. Power BI Desktop (August 2026 or later) asks you to apply them.
- If you have unsaved changes, applying the file changes overwrites them. If you choose Cancel, your unsaved changes stay, and the file changes wait on disk. See [Edit PBIP files outside Power BI Desktop](https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-external-editing).
- With the [Power BI Desktop Bridge](https://learn.microsoft.com/en-us/power-bi/developer/agentic/power-bi-desktop-bridge-overview), the agent can reload the report and take screenshots to check its work.
- To go back, you use git. Microsoft's advice is to commit a baseline before an agent makes large changes.

This route gives you a file diff for every change.

## Way 2: through the open report

Ploten works on the live canvas of the running Power BI Desktop. Its edits go to the open report, not to its files.

- Your agent reads the report as it is now, your unsaved changes included. You do not save first.
- You see each change on the canvas as your agent works. There is no reload.
- Between asks, you can move, resize or change things by hand. Then ask your agent to go on from there.
- After Ploten makes or changes a visual, your selection in Power BI is as you left it.
- Nothing is on disk until you save in Power BI Desktop. Ploten never saves for you.

## Side by side

| | Through the files | Through the open report, with Ploten |
|---|---|---|
| What changes | The PBIR files of a Power BI project | The report open in Power BI Desktop |
| Your unsaved work | Save before the agent edits the files | It stays, and your agent reads it |
| Where you see a change | In Power BI Desktop, after it reloads the files | On the canvas, as your agent works |
| How you go back | Git | Ctrl+Z for page changes |
| Review of each change | A file diff | You look at the page |
| When it is on disk | When the agent writes the files | When you save |

Checked on December 18, 2026. Source: [Can AI build Power BI pages while I keep editing by hand, and undo its changes?](https://ploten.dev/answers/ai-build-power-bi-pages-edit-by-hand-and-undo)

## Which one fits

- You keep reports in git and review each change as a file diff: Microsoft's Power BI Report skill, or an open-source tool that edits the files.
- You build and restyle pages while you look at them, and you also move things by hand: Ploten.
- You only change measures, tables and relationships: Microsoft's [Power BI Authoring MCP server](https://learn.microsoft.com/en-us/power-bi/developer/mcp/power-bi-authoring-mcp).

## Undo

- Ctrl+Z takes back your agent's page changes, newest first, and your earlier edits stay.
- It is Power BI Desktop's own undo list, so it keeps a limited number of steps.
- Ctrl+Z does not take back a change to the data model, or the steps before it.
- Your agent can add a measure, a helper table or a month column that your request needs, and says so after. It asks before it changes something that is in your model, or adds a relationship.

## Common questions

**Do I have to save before my agent starts?** No. The report must be a Power BI project (PBIP), so a .pbix file is saved as a project once. After that, your agent builds on your unsaved changes.

**Can I edit while my agent works on an ask?** Make your change between asks. Your agent then reads the report as it is and goes on from there.

**Does Ctrl+Z take back a new measure?** No. Ctrl+Z takes back changes on a page. It cannot take back a change to the data model, or a step made before one.

**When Power BI cannot draw a visual after a change, what happens?** The answer says so and tells you not to save.

## Limits

- Windows, with Power BI Desktop, June 2026 or later.
- A report saved as a Power BI project (PBIP).
- Claude Code, the Claude desktop app (its Code tab) and Codex. Not Cursor or VS Code yet.
- Tested with Windows and Power BI Desktop in English.

## Start

Free to try for 14 days. [Install guide](https://ploten.dev/docs/install) · [What to ask](https://ploten.dev/docs/use)

See also: [Create and edit report pages and visuals](report-authoring.md) · [Power BI MCP servers compared](power-bi-mcp-servers-compared.md) · [Back to the README](../README.md)

Ploten is independent and not affiliated with Microsoft or Anthropic. It is not related to Plotly.

# Create and edit Power BI report pages and visuals with an AI agent

Ploten is a Power BI MCP server. With it, Claude Code or Codex creates and edits pages and visuals in the report you have open in Power BI Desktop.

Ploten's edits go to the open report, not to its files. You see each change live on the canvas, and your unsaved work stays.

## Supported areas

### Pages

- Build a page or a dashboard from a plain request. Your agent picks the charts and lays out the page.
- Match a request to a kind of page: what changed in a period, the status right now, a breakdown into parts, or the best and the worst.
- Add a sidebar with a page navigator to every page, and fit the charts around it.
- Copy a page, with its visuals and settings, under a new name.
- Delete a page you name. Your agent first tells you which pages go and how many visuals each one holds.
- Add bookmarks, and buttons that use them.

### Visuals

- Create bar, column, line, area, pie, donut and scatter charts.
- Create KPI cards, tables, slicers, buttons, text boxes and shapes.
- Change the fields, colors, settings, chart type, size and position of a visual you already have.
- Delete a visual you name.
- Set how one visual acts on another: filter, highlight or nothing (Edit interactions).
- Set titles and borders on every visual. Give a slicer a subtitle.
- Change or remove a constant line on a chart.
- Build KPI cards with small trend lines, in a stack or in a row, inside one group.

### Layout

- Put a new visual in free space first. On a full page, Ploten tries a smaller size, then opens a new row. It covers a visual only as the last step, and its answer says so.
- Resize and move visuals. Your agent adjusts the layout to fit.
- Group visuals into a card with a title, border and padding, and move it as one.

### Formatting and themes

- Style each new visual from Ploten's design system, or from your brand file. You can keep one brand file per client.
- Switch a report between light and dark themes.
- Load a brand theme file.
- Color values by rules, for example green above target and red below.
- Name a color in words, or by a name such as blue-9 or gray-4.
- Keep the look of what is there: a visual you already have keeps its settings, and a setting you name in your request wins.

### Filters and slicers

- Create slicers, with a list or a slider on a number.
- Sync a slicer across pages.
- Change one limit of a range slicer. The other limit stays.
- Filter a visual to the top 5 or the bottom 10 by a measure, or to a moving period such as the last 13 months.
- Add a filter to a visual. A filter that Power BI cannot draw on a visual is refused before anything changes, and the answer gives the step that makes it work.

### Measures and the data model

- Add measures, calculated columns, tables and relationships, in the same request as the visual that uses them.
- Set the number format of a measure, or clear it.
- Add a calendar table and measures for month, quarter and year to date, and for year over year.
- Create a field parameter with the buttons that switch a chart between fields.
- Create a what-if parameter with its range, step and default value.
- List the visuals and measures that use a measure, before you change it.

Model changes go through Microsoft's Power BI Authoring MCP server. It is optional, and you accept Microsoft's terms for it. Without it, pages, visuals, layout, formatting and themes all work, and a model change stops and says why.

### Checks after a change

- Your agent looks at a picture of the page after each change and fixes small problems, such as an overlap, before it says it is done.
- The answer names text that is cut, and a chart that shows only part of its categories behind a scroll bar.
- When Power BI cannot draw a visual after a change, the answer says so and tells you not to save.
- New measures are checked with Power BI before anything is written. If Power BI finds an error in a new formula, nothing from the request is added to your model.

## A typical flow, with prompts

### 1. Open the report and start your agent

Open the report's .pbip file in Power BI Desktop. Start Claude Code or Codex in the folder that holds it. The steps for each app: [Claude Code and Codex with Power BI Desktop](claude-code-and-codex.md).

### 2. Build the first page

> Build an overview page with revenue, orders and average order, and revenue by month.

Tell your agent who the report is for and what it must show. You can keep that in files in the folder:

> Read @requirements.md and @audience.md, then build the September overview.

### 3. Fix the layout

> Make the left charts wider to fill the gap.

You can also move or resize a visual by hand. Then ask for the next step.

### 4. Add a measure and its visual

> Add a year-to-date revenue measure and a card that shows it.

The measure is in the model before the visual uses it. Check a new measure's numbers yourself, as you would with a measure a colleague wrote.

### 5. Add slicers and rules

> Sync the region slicer across every page.

> Color the bars green above target and red below.

### 6. Set the look of the report

> Use slate for the base UI and a blue theme for the charts.

> Add a sidebar to every page with a page navigator. Fit the charts around it.

### 7. Ask about the data

> Why did revenue drop in March?

### 8. Save

Look at the pages, then save in Power BI Desktop. Nothing is on disk before that.

## What happens in the open report

1. Your agent reads the report as it is now, your unsaved changes included. It also reads the model, so you paste no table names.
2. Ploten makes the change in the open report. The canvas shows it as your agent works.
3. Your agent looks at the page, and says what it did.
4. You keep the change, change it by hand, or take it back with Ctrl+Z.

More about unsaved work and undo: [Change the open report, with no save and reload](live-editing.md).

## Limits

- Windows 10 or 11, and Power BI Desktop, June 2026 or later. On a Mac, both run in a Windows virtual machine.
- The report must be a Power BI project (PBIP). A .pbix file: save it as a project first.
- Claude Code, the Claude desktop app (its Code tab) and Codex only. Not Cursor or VS Code yet.
- Ploten does not rename a page that exists. It names a new page or a copy.
- Filters in the Filters pane for a whole page or for all pages: you set those by hand. A slicer does the same job, and Ploten can sync it across pages.
- Quarters are not a unit for a moving period. Ask for months.
- Ctrl+Z does not take back a change to the data model, or the steps before it.
- Power BI keeps a limited number of undo steps.
- Deleting from the model, and renaming a column or a table, you do in Power BI Desktop.
- Your agent can add a measure, a helper table or a month column that your request needs, and says so after. It asks before it changes something that is in your model, or adds a relationship.
- Tested with Windows and Power BI Desktop in English. Other languages are not tested yet.
- Your agent sends what it reads, data values and pictures of the page included, to its AI provider, and that provider's terms apply.

## Start

Free to try for 14 days. [Install guide](https://ploten.dev/docs/install) · [What to ask](https://ploten.dev/docs/use) · [Changelog](https://ploten.dev/changelog)

See also: [Power BI MCP servers compared](power-bi-mcp-servers-compared.md) · [Back to the README](../README.md)

Ploten is independent and not affiliated with Microsoft or Anthropic. It is not related to Plotly.

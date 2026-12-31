# Ploten: the live report MCP server for Power BI Desktop

This plugin starts Ploten, a separate program on your Windows PC, and does not contain it. Install Ploten first, with the [install guide](https://ploten.dev/claude), then add this plugin. The installer adds an entry of its own to Claude Code. It asks before it adds its guides, a permission rule for its tools and a note in Claude's instructions.

With Ploten, Claude Code edits the Power BI report you have open in Power BI Desktop. Each change shows on the canvas while Desktop stays open, so you do not save, close or reload the report. Its edits go to the open report, not to its files. Your unsaved work stays.

Ploten is a paid program. Free to try for 14 days.

## Example prompts

Ask the way you'd brief a colleague: name the numbers, what to compare them with, and what must stay as it is. Change revenue, target and region to the names in your own report.

- "Build an overview page with revenue, orders and average order, and revenue by month."
- "Color the bars green above target and red below."
- "Add a region slicer and sync it across every page."

## The tools Claude gets

| Tool | What it does |
|---|---|
| `pbi_live_inspect` | Reads the open report: pages, visuals, fields, settings and data. It can take a picture of a page; for another page, it opens that page in Power BI. It changes no visual, no page and nothing in the data model. It writes Ploten's working files: the `.ploten` folder beside the report, its pictures, call records and small state files in the Ploten folder on your PC, and lock files in `%TEMP%\ploten-mcp`. When the report folder uses git, it also adds Ploten's lines to your `.gitignore`. |
| `pbi_live_edit_page` | Creates, changes, moves and deletes pages and visuals in the open report. It also changes the data model when Microsoft's modeling engine is installed: a page request can add a measure, a helper table or a month column that it needs, and its answer says so. When it builds in a report that has no theme of its own, it applies Ploten's theme to the whole report, and its answer says so. It can load a data file or a picture from your PC when you name the file. When Power BI Desktop is closed, it can put a recovery copy back in place of the report's files, and it keeps a copy of the replaced files first. It is the only time that Ploten changes those files. |
| `ploten_install_help` | Is there only when Ploten is not on this PC, or is too old for this plugin. It returns the address of the install guide. |

Ctrl+Z in Power BI Desktop takes back changes on a page. It cannot take back a change to the data model, or a step made before one. Your report is not written to disk until you save.

## Before you start

You need:

- Windows 10 or 11, and Power BI Desktop, June 2026 or later. Tested in English. Other languages are not tested yet.
- Node.js 22 or later.
- Claude Code, or the Code tab of the Claude desktop app with a session that runs on this PC. We do not support Ploten in chat or in Cowork.
- A report saved as a Power BI project (.pbip). A .pbix file: save it as a project first.
- An administrator, once, on many PCs. Ploten needs a setting that opens a local debugging port in Power BI Desktop, and Windows often lets only an administrator turn it on. The install asks for the approval, or gives the one line that an administrator types. No other step needs administrator rights.

These are the steps, and you start each one:

1. Start the free trial at [ploten.dev](https://ploten.dev). Your licence key comes by mail. Then install Ploten with the [install guide](https://ploten.dev/claude).
2. Add this plugin with "Add to Claude" on its page. It is saved to your Claude account, and Claude Code gets it at its next start. This needs Claude Code 2.1.273 or later, signed in with that account. When Claude Code signs in with an API key or a token, the plugin does not come. You can use Ploten without it, because the installer adds its own entry to Claude Code: do step 3 and leave out step 4.
3. Restart Power BI Desktop and Claude Code. Open your report, and start Claude Code in the folder that holds it.
4. Look in Claude Code: `/mcp` shows this plugin's server. The plugin can come a moment after the start: if it does not show, type `/reload-plugins`, or start Claude Code again. If it still does not show, run `/login` once more, start Claude Code again and look again. The installer's own entry, `ploten`, can show there too. At the start of a chat, both can give the two tools. Both work. Claude Code can ask before it uses this plugin's tools, also after your yes in the install: the installer's permission rule covers its own entry only. The [help page](https://ploten.dev/docs/help#claude-plugin) says what you can do about that.

**You added this plugin first?** Start Claude Code, and close it when `/mcp` shows this plugin's server. Then do step 1, and go on with step 3. If the server does not show, do step 1 all the same.

This plugin does none of the other steps for you.

## What this plugin runs

The plugin holds one skill and one MCP server, `ploten`. When Ploten's guides are in Claude Code too, the skill sends Claude to them. Claude Code starts the server with `node` and one readable file, [`server/start.mjs`](server/start.mjs). That file does one of three things:

- **Ploten is not installed.** It starts nothing. It gives Claude one line with the address of the install guide, and one tool, `ploten_install_help`, that returns the same line. On a Mac or on Linux, the line says that Ploten needs Windows. It also asks Claude to tell you one time in a chat, in one short line, when you want to build or change a Power BI page or chart, or to change the report that is open in Power BI Desktop, and Ploten cannot do it. Claude does your request without Ploten and puts that line at the start of its answer. The skill asks Claude for a similar line when the server is not there, for example in chat.
- **An older Ploten is installed.** It starts nothing and gives the address of the page that explains the update, in the same way. This plugin needs Ploten 1.1.13 or later.
- **Ploten is installed.** It starts Ploten's own program on your PC, `%LOCALAPPDATA%\Ploten\launcher\ploten-mcp.mjs`, or the same file in the folder that `PLOTEN_LOCAL_STATE_DIR` names when that variable is set. Ploten is closed source: its code is not in this plugin.

The start file downloads nothing, sends nothing and writes no file. It reads two files in the Ploten folder: the installed version, and the network settings of the install when there are any (a proxy, the Windows certificate store), which it passes to Ploten. It reads no settings of Claude Code and no licence key.

Ploten gets the same environment variables as this start file, as each program does that another program starts. The start file adds two marks: that this plugin started Ploten, and the process number of the program that started the server. It also sets `PBI_COMPANION_MODEL_ADAPTER=1`, unless that variable is set already. That value lets Ploten change the data model. Model changes also need Microsoft's modeling engine, which the installer downloads only after you accept Microsoft's terms. When it is installed, Ploten starts it with each session. It is Microsoft's program, and its terms say that it may collect information about you and your use of it and send it to Microsoft. Without that engine, Ploten makes no model change.

## What the Ploten program and its installer do on your PC (not this plugin)

**Claude Code.** What the installer adds depends on whether it finds this plugin in Claude Code's list of plugins:

| The installer adds | It finds this plugin | It does not find it |
|---|---|---|
| An entry that starts the same program as this plugin's server | It can add one. In most chats that entry gives no tools while this plugin runs | Yes. Your own entry with the name `ploten` is replaced only after you say yes |
| Ploten's guides, as skills | Asks first | Asks first |
| A permission rule, so that Claude uses the two tools without asking each time, and a note in your `CLAUDE.md` | No | Asks first |

- **The note** (only when the installer does not find this plugin, or when you ask for it yourself) is in every session, also when you do no Power BI work. It tells Claude to use Ploten's skills and tools for Power BI reports, not to open the report's files or data files itself, to delete only what you asked it to delete, to answer as a Power BI colleague in short, plain sentences without tool names or file paths, and to give you Ploten's install step when its tools are missing. The plugin works without it.
- **When the installer does not find this plugin.** It asks the `claude` command for the list. It does not find a plugin that you load with `--plugin-dir`, and it can miss one that you added on claude.ai when the PC has only the Claude desktop app. It then sets up Claude Code as the last column says. The entry comes without a question. One question names the guides, the permission rule and the note before the installer adds them. After a no, or when there is no terminal to ask in, it adds only the entry. If you made your own entry with the name `ploten`, the question names the entry too, and without a yes the installer changes nothing in Claude Code. After a yes, you can still delete each of these parts.
- **Ploten first, then this plugin.** What the installer added stays. In most chats its entry then gives no tools while the plugin runs. Both sets of tools can still show at the start of a chat, after `/clear`, and in the Code tab of the desktop app. Both work. The installer's permission rule does not cover this plugin's tools.
- **Permission.** Claude Code can ask before it uses this plugin's tools. The [help page](https://ploten.dev/docs/help#claude-plugin) says what you can do about that.
- **Later.** An update of Ploten keeps the skills and the note up to date. If you took out the guides, the permission rule or the note, an update does not add them again. The guides are one set: if you keep one of them, an update brings the others back. Delete all of them to keep them out. The uninstall removes what the installer added.

**Everything else:**

- **If you remove this plugin,** Ploten stays installed and the Power BI setting stays on. The [install guide](https://ploten.dev/claude) has the uninstall. The [help page](https://ploten.dev/docs/help#claude-plugin) says how to go on without the plugin.
- **The Claude desktop app and Codex.** When they are on your PC, the installer asks one question before it sets them up. After a no, or when there is no terminal to ask in, it changes nothing there. After a yes, it adds an entry that starts the same program: in the app's settings file `claude_desktop_config.json`, and in Codex, with a marked block in `AGENTS.md`, skills, and an approval so that Codex uses the two tools without asking each time. An update normally asks nothing about an app that Ploten has set up already. The app's Chat can read this entry and start Ploten too, but we do not support it there. In the app's Code tab, both sets of tools can show. When the app runs, the installer asks before it closes it.
- **One Power BI setting.** Ploten reaches Power BI Desktop through a local debugging port. The install turns it on only after you say yes. The port listens only on this PC, and any program on this PC can use it while Power BI Desktop is open. The uninstall puts the setting back when it is only yours. When you clicked Yes at Windows' question in the install, or an administrator typed the install's line, it stays on for every user of the PC, and the uninstall prints the line that removes it. A setting that your IT team made stays too.
- **In your report folder.** A `.ploten` folder with notes on the report's pages and fields, logs of Ploten's changes, and up to 10 copies of the report's saved files, for recovery. A copy holds the report's pages and visuals, with the filter values in them, and not the data model. When the folder uses git, Ploten also adds its lines to `.gitignore`. The uninstall leaves this folder; you can delete it. When you ask Ploten to load your brand file, it saves the file there too, as `brand.json`.
- **What Claude sees.** Names, formulas and data from your report, file paths on your PC, and pictures of the page. Claude Code sends them to Anthropic under Anthropic's terms.
- **Internet addresses.** This plugin's file `plugin.json` names one: `pass.ploten.dev`, for the licence check. It is the only internet address that Ploten itself connects to while it runs. Microsoft's modeling engine and Power BI Desktop are Microsoft's programs. Microsoft decides which addresses they use, so they are not in that list.

More on the files, programs and addresses, also those that the installer uses: the [notes for IT](https://ploten.dev/it-note).

## Help and privacy

- Support: https://ploten.dev/docs/help
- Reviewers: mail hello@ploten.dev for a test key, a sample report and a one-page guide.
- Privacy: https://ploten.dev/privacy. Ploten's licence check runs at each start of Ploten, about once a day while it runs, more often near the end of a licence period, when a tool call finds no valid licence, and when you install, update or uninstall. It sends `pass.ploten.dev` your licence key, a PC code, the Ploten version and, after the first check, the id of this PC's place on your key. From these checks we see the IP address and the days on which Ploten was active on each PC. Nothing from your report comes to us: no names, no formulas, no data, and no record of what you or your agent do.
- Contact, also for a security problem: hello@ploten.dev

The files in this plugin: MIT, see [LICENSE](LICENSE). Ploten itself is not open source. Its terms: https://ploten.dev/terms

Ploten is independent and not affiliated with Microsoft or Anthropic. It is not related to Plotly.

---
name: ploten-power-bi
description: Connects Claude Code to Ploten, a separate program that edits the report open in Power BI Desktop. Use when the user wants to build or change a Power BI page or chart, or to change the open report, asks for Ploten, or asks why its tools are missing. Not for work only on report or model files that the user names, or for the Power BI service.
---

# Ploten for Power BI Desktop

Ploten lets Claude Code edit the report the user has open in Power BI Desktop. The changes appear on the canvas while Desktop stays open. Ploten runs on the user's Windows PC, next to Power BI Desktop.

This plugin starts the Ploten that the user installed. Ploten is a separate, paid program, free to try for 14 days.

## Step 1: look for the Ploten tools

Say nothing about Ploten and leave this skill when the user does not want Ploten, when the request is only for report or model files that they name or for the Power BI service, or when it is neither to build or change a Power BI page or chart nor to change the report that is open in Power BI Desktop. A named report that is open in Power BI Desktop is the open report, not a file. All this does not count when they ask for Ploten or its tools.

In a Cowork session, when Ploten's tools are there or the user asks for Ploten, first tell them that Ploten does not support Cowork, also when its tools show there, and that it works in Claude Code on a Windows PC. Use its tools in Cowork only when the user says so.

Look at the tools in this session. MCP tools show with a server prefix, so match the end of the name:

- `pbi_live_inspect` and `pbi_live_edit_page` are there: Ploten is ready. Use them for the user's request. If Ploten's own guide, the skill `pbi-dashboard-authoring`, is in this session, use it for this request too. If an answer is a licence stop, go to "A licence stop".
- Only `ploten_install_help` is there: Ploten is not installed on this PC, is too old for this plugin, or this session does not run on Windows. If the user asks for Ploten or for its tools, go to step 2. Else go to "A plain ask".
- None of the three is there: search the tools by these names first. Still none, and the user did not ask for Ploten: go to "A plain ask". Still none, and they did:
  - In chat or in Cowork: say that Ploten is a separate, paid program for Windows, free to try for 14 days, and that it works in Claude Code there. Give the user the install guide, https://ploten.dev/claude.
  - In Claude Code: the server did not start; Node.js 22 or later can be missing. Give the user the help page, https://ploten.dev/docs/help.

## A plain ask, and Ploten cannot run here

The user wants to build or change a Power BI page or chart, or to change the open report, and did not name Ploten. It is Power BI when the user says so, or when the chat or the folder holds a Power BI report or model and the user names no other kind of page or chart, such as a web page or a Python chart. They do not have to say that a report is open. If another tool in this session can do that live in an open report, use that tool and say nothing about Ploten. Else do the request as you would without this plugin, and begin the answer that ends this turn, also when it is a question, with the line below, one time in this chat. The user may not see a note between your steps. Do not say the line again, do not call `ploten_install_help` for it, and do not wait for an answer to it.

The line: the instructions of this plugin's server hold it. No such instructions in this session:

- In Claude Code on Windows: "You added Ploten, but its tools are not in this session, so I can't change your open report live. Its help page: https://ploten.dev/docs/help"
- Everywhere else: "Ploten works in Claude Code on a Windows PC, so I can't change your open report from here."

## Step 2: give the user the install guide

Call `ploten_install_help` and give the user its answer. It says which case this is, and it holds the install page: https://ploten.dev/claude

When Ploten is not installed and that answer did not say what it is, say it: a separate, paid program for Windows, free to try for 14 days.

Name what Ploten needs, so that the user sees if it fits before they start:

- Windows 10 or 11, with Power BI Desktop, June 2026 or later. On a Mac: Windows 11 in a virtual machine, with Power BI Desktop, Ploten and Claude Code inside it.
- Claude Code started in Windows itself, not in WSL.
- Node.js 22 or later.
- The report saved as a Power BI project (a `.pbip` file).
- On many PCs an administrator, once: Windows often locks the one Power BI setting that Ploten needs. A user who is no administrator gives their IT team this page: https://ploten.dev/it-note

The user does the install, on that page. Do not run an install command for them. If other tools in this session can do the request, tell the user and let them choose.

## A licence stop

When a Ploten tool answers that Ploten is not activated or that the subscription is not active, its answer ends "Power BI and your report are not changed." Give the user that answer and the help page, https://ploten.dev/docs/help. Then stop. Send the request again after the user says that they did the step.

## Licence of these files

The MIT licence covers this plugin's files. Ploten itself is a paid program and not open source.

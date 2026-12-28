---
name: ploten-power-bi
description: Use when the user asks for Ploten, wants Ploten to work on the report that is open in Power BI Desktop, or asks why the Ploten tools are missing. Tells Claude how to see if Ploten is ready on this PC and, when it is not, which page to give the user.
---

# Ploten for Power BI Desktop

Ploten lets Claude Code edit the report the user has open in Power BI Desktop. The changes appear on the canvas while Desktop stays open. Ploten runs on the user's Windows PC, next to Power BI Desktop.

This plugin starts the Ploten that the user installed. Ploten is a separate, paid program, free to try for 14 days.

## Step 1: look for the Ploten tools

Look at the tools in this session. MCP tools show with a server prefix, so match the end of the name:

- `pbi_live_inspect` and `pbi_live_edit_page` are there: Ploten is ready. Use them for the user's request. If an answer is a licence stop, go to "A licence stop".
- Only `ploten_install_help` is there: Ploten is not installed on this PC, is too old for this plugin, or this session does not run on Windows. Go to step 2.
- None of the three is there: search the tools by these names first. Still none: in chat, say that Ploten works in Claude Code on Windows. In Claude Code, the server did not start; Node.js 22 or later can be missing. Give the user the help page, https://ploten.dev/docs/help.

## Step 2: give the user the install guide

Call `ploten_install_help` and give the user its answer. It says which case this is, and it holds the install page: https://ploten.dev/docs/install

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

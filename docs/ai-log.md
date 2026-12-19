# AI log

How the team used AI: the main prompts, what came out, what we decided and what we checked.
Each member writes their own part. Prompts are translated from Hebrew and shortened.

## Noa Yakobson: design and standards

Tool: Claude Code, model Opus 5.5.

### 2026-12-19 · Review of PR 1

- **Prompt:** "Log in to Moodle to see what the project needs, and only then tell me what to write to Shira in the comments." (I did the login myself.)
- **Result:** draft review comments on the CI and ktlint pull request.
- **Checked:** the code was read against the brief. The app was not built or run.
- **Session:** TODO link

### 2026-12-19 · Theme and colors

- **Prompts:** "Add it to the existing repo on my own branch, and give me more color ideas from a web search of innovative, aesthetic sites." Then: "I want clean and smart with a feminine touch, so petrol is good, but add a pastel."
- **Result:** `docs/plans/m3-theme.md` and `docs/ux/DESIGN.md`, written by the AI.
- **My decision:** petrol with pastel lavender.
- **Checked:** a script tested 32 text and background pairs; the lowest contrast is 5.0:1.
- **Session:** TODO link

### 2026-12-19 · Clickable mockups

- **Prompt:** "Here is a guide for mockups. It is from another project, so adapt it to this one."
- **Result:** the generator and 19 screens, in light and dark, in `docs/ux/mockups/`, written by the AI.
- **My decision:** I saw the first area before the other screens were built, and sent back the buttons.
- **Checked:** 85 automatic checks pass, and the main flow was clicked in a local preview by the AI.
- **Session:** TODO link

| What the AI got wrong | Found by | Fix |
| --- | --- | --- |
| Filter and condition buttons had a double frame on the canvas | Noa, looking at the mockups | The style now targets one class, and the local preview wraps text like the canvas |
| The pin was missing from the pickup map | Screenshot check | The position is set in the template |
| Labels in the nearby list were stretched and looked like a book status | Screenshot check | Own neutral style, aligned to the top |
| The nearby list was too short to scroll, so more books did not load by scrolling | Clicking through the flow | Six books are shown at first instead of five |

The first commit on `feature/noa-first-tasks` was made through Claude Code at my request, under my name.

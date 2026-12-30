# Plan: documentation changes for PR #3 (branch chore/docs-nav3-and-setup)

## Context
The course's final project brief, lecture 6 and Noa's review on PR #3 require doc updates: a back stack per tab, Back behavior, navigation traps, proven tests, screenshots, release, an architecture summary and an AI log with prompts and sessions. Docs only: no Kotlin, no Gradle, no commits. Lecture slide and brief references are taken from your message; I have not checked them.

## Check before approving
1. **Already partly done (uncommitted):** item 1 has a first version, and the item 9 REVIEW_LOG entry exists. I will update both, not add duplicates. "Current line" below means the working tree.
2. **One change to your wording (item 1):** "Only the entryProvider calls the Navigator" would forbid the bottom bar (`navigate`, `reselect`) and `NavDisplay`'s `onBack` (`goBack`, needed by item 3) from calling it. I propose: "Only the app navigation code in `nav/AppNavigation.kt` (the `entryProvider`, the bottom bar and `NavDisplay`'s `onBack`) calls the Navigator."
3. **ai-log "header line":** the file has no field template, only the sentence on line 3. I will add the field names to it.
4. `docs/navigation.md` and `docs/back-button-test.md` do not exist. You asked for rules about them, so I will not create them.

## Changes

| # | File | Section | Current line | New line |
|---|---|---|---|---|
| 1 | CLAUDE.md | after Stack (new "Architecture") | (none) | see block A |
| 2 | CLAUDE.md | Navigation rules, line 71 | One back stack per bottom-bar tab (each from `rememberNavBackStack`), and one `NavDisplay` ... never a back stack. | One back stack per bottom-bar tab (each from `rememberNavBackStack`), kept in a `NavigationState` class, and one `NavDisplay` that shows the stacks in use, in `nav/`. Every move goes through one `Navigator` class (`navigate`, `reselect`, `goBack`). Only the app navigation code in `nav/AppNavigation.kt` calls it; screens get lambdas such as `onBookClick(id)`, never a back stack or the Navigator. |
| 3 | standards.md | 1 layout, line 14 | `nav/  Routes.kt (all routes), AppNavigation.kt (tab back stacks and NavDisplay)` | `nav/  Routes.kt (all routes), NavigationState.kt (tab back stacks), Navigator.kt (every move), AppNavigation.kt (NavDisplay)` |
| 4 | standards.md | 3 checklist, new item 9 | (none) | 9. Never `removeLast()` or `removeFirst()` on a list; use `removeAt(lastIndex)` or `removeAt(0)`. They crash on Android 14 and older, and our `minSdk` is 26. |
| 5 | standards.md | 5, line 108-109 | Screenshots of the app's screens, light and dark, go in `docs/screenshots/`. | Screenshots of the main screens in light, dark and dynamic color go in `docs/screenshots/`. |
| 6 | standards.md | 7 rule 3 | One back stack per bottom-bar tab ... never a back stack. | One back stack per bottom-bar tab (each from `rememberNavBackStack`), kept in a `NavigationState` class, and one `NavDisplay` that shows the stacks in use. Every move goes through one `Navigator` class (`navigate`, `reselect`, `goBack`). Only the app navigation code in `nav/AppNavigation.kt` (the `entryProvider`, the bottom bar and `NavDisplay`'s `onBack`) calls the Navigator; screens receive lambdas such as `onBookClick(id)`, never a back stack or the Navigator. |
| 7 | standards.md | 7 rule 5 | The bottom bar switches the current tab. Each tab keeps its own back stack ... (lesson 6). | The bottom bar switches the current tab through the Navigator. Each tab has its own back stack in `NavigationState`, so it returns to where the user was (lesson 6). |
| 8 | standards.md | 7 rule 7 | Back always works and returns to where the user came from. | Back pops the current tab's stack. At the root of any tab other than the start tab it switches to the start tab; at the root of the start tab it leaves the app. Up does the same as Back. The `Navigator` has unit tests for these cases. |
| 9 | standards.md | 7 rule 8 | `docs/navigation.md` lists every route and changes in the same commit as any new route. | `docs/navigation.md` holds the graph (Mermaid), the start, the tabs, which screens are destinations and which are state, and a table of what Back does from each screen. It lists every route and changes in the same commit as any new route. |
| 10 | standards.md | 7 new rule 9 | (none) | No `BackHandler` inside screens: `NavDisplay`'s `onBack` handles system Back and predictive back. The only exception is a screen with unsaved changes asking before leaving. |
| 11 | standards.md | 7 new rule 10 | (none) | `NavKey` keys need the Kotlin serialization plugin. Never add `navigation-compose`. |
| 12 | standards.md | 7 new rule 11 | (none) | `docs/back-button-test.md` lists the device checks; run it after every navigation change. |
| 13 | standards.md | 11, new bullet | (none) | For every feature, break the logic once on purpose, see the test fail, undo it, and say so in the pull request. |
| 14 | standards.md | 12, line 195 | A red CI blocks the merge. | A pull request merges to `main` only when CI is green. |
| 15 | standards.md | 12, line 196 | The release is a tagged GitHub release with the APK attached. | The submitted version is a tagged GitHub release with a signed release APK. The release keystore stays outside Git. |
| 16 | standards.md | 13 step 6 (consistency with 15) | Release: a tagged release with the APK. | Release: a tagged release with the signed release APK. |
| 17 | reviewer.md | Kotlin check | ... JSON through kotlinx.serialization. | adds: no `removeLast()` or `removeFirst()` on a list (use `removeAt`). |
| 18 | reviewer.md | Navigation check | Navigation 3 only ... one back stack per bottom-bar tab, back stacks change only in event handlers ... | Navigation 3 only (no `NavHost`, `NavController` or `navigation-compose`), `NavKey` routes in `nav/Routes.kt` carry ids, one back stack per bottom-bar tab in `NavigationState`, one `NavDisplay`, every move through the `Navigator`, which only `nav/AppNavigation.kt` calls; screens get lambdas, never a back stack or the Navigator; back stacks change only in event handlers; no `BackHandler` in screens except to ask about unsaved changes; `docs/navigation.md` updated with any new route. |
| 19 | ai-log.md | line 3 | One entry per use of an AI tool. The history must match the commits (see ...). | adds: Each entry has Date, Tool, Prompt, Session, Task, Verified, By hand and Review. |
| 20 | ai-log.md | entry 1, after Tool | (none) | see block B |
| 21 | ai-log.md | entry 2, after Tool | (none) | see block C |
| 22 | REVIEW_LOG.md | entry "One back stack for all tabs" | Found by: teammate review on PR #3 | Found by: Noa's review on PR #3 |
| 23 | REVIEW_LOG.md | same entry | Fix: one back stack per bottom-bar tab, one NavDisplay showing the current tab | Fix: one back stack per bottom-bar tab in NavigationState, moves through one Navigator, one NavDisplay showing the stacks in use |
| 24 | REVIEW_LOG.md | same entry | Rule: standards.md section 7, rule 3, and the reviewer agent checks it | Rule: CLAUDE.md "Navigation rules", standards.md section 7 rules 3 and 5, and the reviewer agent checks it |
| 25 | standards.md | 7 new rule 12 (your addition) | (none) | `navigate()` ignores a key that is already on top of the current stack, so a double tap opens a screen once. The `Navigator` has a unit test for it. |
| 26 | reviewer.md | Navigation check (your addition, joins row 18) | (none) | `navigate()` ignores a key already on top of the current stack, with a `Navigator` unit test. |

### Block A
```
## Architecture

- Modular MVVM: screens and ViewModels live in feature folders.
- Repositories in `data/` are the only layer that touches Room, Ktor and Firebase.
- Room is the source of truth.
- Metro builds the graph in `di/`.
- Details: docs/standards.md sections 1 and 2.
```

### Block B
```
Prompt:    "The next step with you is CI: prepare the workflow file and the ktlint addition to Gradle, and I commit." Then I sent build.gradle.kts, app/build.gradle.kts and gradle/libs.versions.toml so the versions match the project.
Session:   https://claude.ai/code/project/chan_01DcoQgKXFrT76tBCRFzZ1Bx?thread=cmsg_01DcoQgKXFrT76tBCRFzZ1Bx2hDuzSHzV6AWcA2D3Cs1Yn (messages of 2026-12-15)
```

### Block C
```
Prompt:    "The lecturer said to use Navigation 3."  A follow-up on 2026-12-30 fixed one back stack to one back stack per tab, after Noa's review on PR #3.
Session:   https://claude.ai/code/project/chan_01DcoQgKXFrT76tBCRFzZ1Bx?thread=cmsg_01DcoQgKXFrT76tBCRFzZ1Bx2hDuzSHzV6AWcA2D3Cs1Yn (messages of 2026-12-16 and 2026-12-30)
```

Row 4 adds `removeAt(0)` as the replacement for `removeFirst()`, which your text did not spell out.

## After approval
1. Save a copy of this plan as `docs/plans/docs-pr3-brief-and-lesson6.md` (CLAUDE.md, Agents). It is untracked, so `git diff --stat` will not list it.
2. Make the edits above.

## Verification
- `./gradlew ktlintCheck`
- `git diff --stat` and `git status --short`
- Read the full `git diff` against the table.
- List every changed file and what was not run (`assembleDebug`, `test`: docs only). No commit.

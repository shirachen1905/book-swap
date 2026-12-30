## 1 · minSdk 31 made the theme fallback dead code
Generated:  app/build.gradle.kts, minSdk = 31 (Claude)
Why wrong:  no device below Android 12 could run the app, so the seed-color fallback in Theme.kt (M10) was never used or tested
Found by:   teammate review on the CI pull request
Fix:        minSdk = 26
Rule:       minSdk 26 in SPEC.md section 5

## 2 · One back stack for all tabs
Generated:  CLAUDE.md and docs/standards.md section 7, "One back stack" (Claude)
Why wrong:  all tabs share one history, so a tab does not return to where the user was
Found by:   Noa's review on PR #3
Fix:        one back stack per bottom-bar tab in NavigationState, moves through one Navigator, one NavDisplay showing the stacks in use
Rule:       CLAUDE.md "Navigation rules", standards.md section 7 rules 3 and 5, and the reviewer agent checks it

## 3 · AI log claimed fields that an entry did not have
Generated:  docs/ai-log.md line 4, "Each entry has ... By hand and Review" (Claude)
Why wrong:  entry 2 had neither field, so the log said something false to whoever grades or reviews it
Found by:   reviewer agent, finding F1
Fix:        added "By hand:" and "Review:" to entry 2
Rule:       docs/ai-log.md line 4: every entry has all the listed fields

## 4 · AI log entry rewritten with a later change
Generated:  docs/ai-log.md entry 2, Task changed to "a back stack per tab" (Claude)
Why wrong:  commit c47889a wrote "one back stack", so the log no longer matched the history
Found by:   reviewer agent, finding F2
Fix:        restored "one back stack" in Task; the Prompt and Review lines record the later fix
Rule:       docs/standards.md section 13: the history must match docs/ai-log.md

## 5 · Reviewer checklist missed the Back tests
Generated:  .claude/agents/reviewer.md, navigation check without the Back-case unit tests or docs/back-button-test.md (Claude)
Why wrong:  a change could pass review with untested Back behavior and no device check
Found by:   reviewer agent, finding F3
Fix:        added both to the navigation check
Rule:       .claude/agents/reviewer.md navigation check

## 6 · AI log pointed to an entry that did not exist
Generated:  docs/ai-log.md entry 2 referring to "entry 3", and no entry for the work of 2026-12-30 (Claude)
Why wrong:  the reference led nowhere and one use of an AI tool was not logged
Found by:   reviewer agent, finding F6
Fix:        added entry 3 to docs/ai-log.md
Rule:       docs/ai-log.md line 3: one entry per use of an AI tool

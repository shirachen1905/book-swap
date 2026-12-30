# AI log

One entry per use of an AI tool. The history must match the commits (see `docs/standards.md`, section 13).
Each entry has Date, Tool, Prompt, Session, Task, Verified, By hand and Review.

## 1 · Building the CI
Date:      2026-12-15
Tool:      Claude
Prompt:    "The next step with you is CI: prepare the workflow file and the ktlint addition to Gradle, and I commit." Then I sent build.gradle.kts, app/build.gradle.kts and gradle/libs.versions.toml so the versions match the project.
Session:   https://claude.ai/code/project/chan_01DcoQgKXFrT76tBCRFzZ1Bx?thread=cmsg_01DcoQgKXFrT76tBCRFzZ1Bx2hDuzSHzV6AWcA2D3Cs1Yn (messages of 2026-12-15)
Task:      GitHub Actions workflow (`.github/workflows/ci.yml`) that runs `ktlintCheck`, `test` and
`assembleDebug` on every pull request and checks that `docs/standards.md` exists and is
referenced from CLAUDE.md. ktlint plugin, `.editorconfig`, and `minSdk` raised to 26.
Verified:  `./gradlew ktlintCheck test assembleDebug` locally, then a green CI run on the PR.
By hand:   Moved `ci.yml` and `.editorconfig` to the right folders, added the ktlint entries to
`libs.versions.toml`, and replaced the wildcard imports in the two template tests
(ktlint cannot fix those automatically).
Review:    The PR reviewer pointed out that `minSdk 31` made the pre-Android 12 theme fallback
dead code. Changed to 26, which also keeps `java.time.Instant` without desugaring.

## 2 · Switching the docs to Navigation 3
Date:      2026-12-16
Tool:      Claude
Prompt:    "The lecturer said to use Navigation 3."  A follow-up on 2026-12-30 fixed one back stack to one back stack per tab, after Noa's review on PR #3.
Session:   https://claude.ai/code/project/chan_01DcoQgKXFrT76tBCRFzZ1Bx?thread=cmsg_01DcoQgKXFrT76tBCRFzZ1Bx2hDuzSHzV6AWcA2D3Cs1Yn (messages of 2026-12-16 and 2026-12-30)
Task:      The lecturer instructed the team to use Navigation 3, in the lecture on Sunday
2026-12-13. Updated the navigation rules in CLAUDE.md, SPEC.md, docs/standards.md,
docs/product-spec.md and .claude/agents/reviewer.md: `NavKey` routes, one back stack
and `NavDisplay`, and no `NavHost` or `NavController`.
Verified:  Read every changed line before the commit, and checked that the library is stable
(Navigation 3 release notes on developer.android.com). The dependencies are added to
Gradle only with the navigation skeleton.
By hand:   Copied the five files into the repo and read every changed line. Added the date of the lecturer's instruction (2026-12-13) on 2026-12-20. No other manual edits.
Review:    Noa's review on PR #3: one back stack for all tabs breaks "each tab keeps its place". Fixed on 2026-12-30 (entry 3), and logged in REVIEW_LOG.md.

## 3 · Aligning the docs with the brief and lesson 6
Date:      2026-12-30
Tool:      Claude Code
Prompt:    "Documentation changes only: no Kotlin, no Gradle, no commits. [...] Make these changes. Each one is required by the course's final project brief or by what lecture 6 taught"
Session:   https://claude.ai/code/project/chan_01DcoQgKXFrT76tBCRFzZ1Bx?thread=cmsg_01DcoQgKXFrT76tBCRFzZ1Bx2hDuzSHzV6AWcA2D3Cs1Yn (messages of 2026-12-30).
Task:      A back stack per tab, Back behavior, navigation traps, proven tests, screenshots, release, an Architecture section in CLAUDE.md, Prompt and Session fields in the AI log, and REVIEW_LOG entries.
Verified:  `./gradlew ktlintCheck` and `./gradlew test` passed (results were up to date, no code changed). The reviewer agent ran after each round of fixes.
By hand:   Reviewed the plan table before approving, accepted the change to the Navigator wording, added the double-tap rule, and answered the reviewer's findings (By hand for entry 2, F2, F4, F5).
Review:    The reviewer agent found F1 to F6; F1 to F4 were fixed, F5 goes in the PR description, and F6 is this entry.

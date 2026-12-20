# AI log

One entry per use of an AI tool. The history must match the commits (see `docs/standards.md`, section 13).

## 1 · Building the CI
Date:      2026-12-15
Tool:      Claude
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
Task:      The lecturer instructed the team to use Navigation 3, in the lecture on Sunday
2026-12-13. Updated the navigation rules in CLAUDE.md, SPEC.md, docs/standards.md,
docs/product-spec.md and .claude/agents/reviewer.md: `NavKey` routes, one back stack
and `NavDisplay`, and no `NavHost` or `NavController`.
Verified:  Read every changed line before the commit, and checked that the library is stable
(Navigation 3 release notes on developer.android.com). The dependencies are added to
Gradle only with the navigation skeleton.

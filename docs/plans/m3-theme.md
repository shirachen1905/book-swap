# Plan: Material 3 theme

- **Spec item:** M10 (Material 3 design) in `SPEC.md`
- **Branch:** `feature/m3-theme`
- **Owner:** Noa Yakobson
- **State:** draft, waiting for team review. No code is written before the plan is approved.

## Goal

Replace the purple template colors with one app theme that every screen and mockup uses:
our own light and dark schemes from a seed color, dynamic color on Android 12 and above,
typography, shapes and spacing.

## Open decisions

| # | Decision | Proposal | Decided |
| --- | --- | --- | --- |
| D1 | Seed color, with an optional accent for the tertiary role | Navy `#06285A` with orange `#FD8636`. Alternatives: petrol `#005453` with coral `#F85E34`, tangerine `#F85E34`, olive `#4F5B12` with amber `#C98A1B`, emerald `#00BB88` with lemon `#E7E72B`, indigo `#3F46DC` with orchid `#B555C6`, terracotta `#A1472B`, forest `#3F6B3A`, ink blue `#2E5E8F` | open |
| D2 | `minSdk` | 26, so the fallback to our schemes can run on Android 8 to 11 (raised in PR 1) | open |
| D3 | Font | The system font: it covers Hebrew and English and adds no library | open |

## Depends on

PR 1 (`chore/ci-ktlint`) reformats `Color.kt`, `Theme.kt` and `Type.kt`. Merge it first, then
update this branch from `main`, to avoid conflicts and to have ktlint and CI.

## Steps

1. **`docs/ux/DESIGN.md`**: the seed, all color roles in light and dark, type roles, shapes,
   spacing, sizes, and which role each book status uses.
2. **Tests first** (they fail until step 3):
   - every text and background pair in both schemes has a contrast of at least 4.5:1
   - dynamic color is used only when it is enabled and the SDK is 31 or above
   - the dark scheme is chosen when the system is dark, the light scheme otherwise
3. **`ui/theme/Color.kt`**: `LightColors` and `DarkColors` with every role, including the surface
   containers. A role that is not set falls back to Material's default lavender.
4. **`ui/theme/Theme.kt`**: `BookSwapTheme` picks the scheme. The choice is a small pure function,
   so it can be tested without a device.
5. **`ui/theme/Type.kt`, `Shape.kt`, `Spacing.kt`**: type roles; corners 8, 12 and 16 dp; spacing
   4, 8, 12, 16, 24 and 32 dp, read as `MaterialTheme.spacing`.
6. **`ui/preview/ThemePreviews.kt`**: one annotation for light, dark, Hebrew, font 200%, small
   phone and tablet, and a sample screen that shows the theme.

## Book status colors

| Status | Roles |
| --- | --- |
| available | `primaryContainer` / `onPrimaryContainer` |
| reserved | `tertiaryContainer` / `onTertiaryContainer` |
| given | `surfaceVariant` / `onSurfaceVariant` |

Status is always shown with a text label or an icon too, never by color alone.

## Not in this plan

Screens, mockups, navigation, and the `m3-compose-screen` skill. Each gets its own plan.

## Done when

- `./gradlew test`, `./gradlew ktlintCheck` and `./gradlew assembleDebug` pass.
- The app was run in light, in dark, and with dynamic color on and off.
- No hex color exists outside `ui/theme/Color.kt`.

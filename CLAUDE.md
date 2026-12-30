# Book Swap

An Android app for swapping books in a neighborhood. A user uploads a book with a photo,
a condition and a note; other users see nearby books on a map, open the details and ask
for the book. Book details come from the Open Library REST API.

Read SPEC.md before you write code. Details of every rule below are in docs/standards.md.

## Stack

- Kotlin 2.x, Jetpack Compose, Material 3 (`androidx.compose.material3` only)
- MVVM: ViewModel, StateFlow, one UiState per screen
- Room: the source of truth and the cache, for objects and for images
- Ktor client: Open Library (search.json, works, covers)
- Metro: dependency injection
- Coil: showing images only, never storing them
- Firebase Auth, Firestore and Storage
- Maps Compose and the fused location provider
- Navigation 3 (`androidx.navigation3`), the navigation library taught in the course; routes are `NavKey` keys that carry ids
- Versions live only in `gradle/libs.versions.toml`

## Architecture

- Modular MVVM: screens and ViewModels live in feature folders.
- Repositories in `data/` are the only layer that touches Room, Ktor and Firebase.
- Room is the source of truth.
- Metro builds the graph in `di/`.
- Details: docs/standards.md sections 1 and 2.

## Commands

- `./gradlew assembleDebug` must pass on a clean clone
- `./gradlew test`
- `./gradlew ktlintCheck`

## Never

- XML layouts, Fragments, AppCompat, View Binding, Material 2 (`androidx.compose.material`)
- Navigation Compose (`NavHost`, `NavController`), string routes, passing whole objects between screens, or the back stack inside a screen composable
- Hard-coded versions, colors, dp gaps, font sizes or user-facing strings
- Glide or Picasso; Coil is for showing images only
- Firebase offline persistence as the cache: Room is the cache
- `!!`, `lateinit` to silence the compiler, `GlobalScope`, `runBlocking`, raw threads
- A library, a permission or a Firebase service that is not in SPEC.md
- Committing `google-services.json`, keystores, API keys or `local.properties`
- Any edit or delete of a book or its photo that skips the `ownerId` check
- `git commit`, `git push` or `git merge`: the team members commit, you never do

## Kotlin rules

- Handle the null or change the type. Models are data classes; states are sealed.
- Errors are values or specific exceptions, never swallowed. No `catch (e: Exception)` that hides.
- JSON through kotlinx.serialization only. Time is `java.time.Instant`, never a String.
- Network and database work runs off the main thread with `withContext(Dispatchers.IO)`.

## UI rules

- Colors, type and shapes from `MaterialTheme` only. Spacing from `MaterialTheme.spacing`.
- No fixed height on text. Every string in resources, in English and in Hebrew; counts use plurals.
- `start` and `end`, never `left` and `right`; directional icons are `autoMirrored`.
- Modifier order: size, clickable, then padding. Touch targets are at least 48 dp.
- Small components, each with `@ThemePreviews` (light, dark, Hebrew, font 200%, small phone, tablet).
- Dynamic color on Android 12+, with the seed-color scheme as the fallback.

## State and screen rules

- Screens are stateless: state and one `onEvent` lambda in. The lowest common parent owns the state.
- State holds immutable values. Replace, do not mutate.
- Typed, picked, scrolled or opened: `rememberSaveable`, and only ids, never whole objects.
- `remember(keys)`: every input is a key. No I/O, sorting or filtering in a composable body.
- Side effects only in effect APIs with the right key.
- Lazy lists have `key = { it.id }`, and `contentType` for mixed rows.
- Every list screen has Loading, Empty, Error and Content, with the texts from the UX spec.

## Navigation rules

- Navigation 3: each route is a `@Serializable` object or class that implements `NavKey`, all in `nav/Routes.kt`.
- Routes carry ids (a book id), never objects. The next screen loads the book by id.
- One back stack per bottom-bar tab (each from `rememberNavBackStack`), kept in a `NavigationState` class, and one `NavDisplay` that shows the stacks in use, in `nav/`. Every move goes through one `Navigator` class (`navigate`, `reselect`, `goBack`). Only the app navigation code in `nav/AppNavigation.kt` calls it; screens get lambdas such as `onBookClick(id)`, never a back stack or the Navigator.
- Navigate (change the back stack) only from event handlers, never in a composable body.
- Switching tabs keeps each tab's own back stack, so every tab returns to where the user was (lesson 6).
- Change `docs/navigation.md` in the same commit as any new route.

## Device rules

- Every register has its unregister, in the matching place (`LifecycleStartEffect` and `onStopOrDispose`).
- Never keep an Activity, Context or View in an object.
- Ask for the least permission, on a tap, with a rationale and a denied path. Coarse location unless SPEC.md says fine.
- One-shot `getCurrentLocation` unless SPEC.md needs updates. Name the developer.android.com page for any API you use.

## Agents

- The builder writes. The reviewer reviews, read-only. The builder never approves its own work.
- Plan first, in plan mode. Save the plan in `docs/plans/`. Work on a `feat/`, `fix/` or `chore/` branch.
- Every real finding goes into REVIEW_LOG.md: Generated, Why wrong, Found by, Fix, Rule.
- When an agent repeats a mistake, fix this file, the skill or the agent in the same commit.
- Skills live in `.claude/skills/`, agents in `.claude/agents/`. Rules go here, steps go in skills, roles go in agents.

## Done means

- It builds, you ran it, and `./gradlew test` and `./gradlew ktlintCheck` pass.
- You list every file you changed, and say what you ran and what you did not run.
- The spec item and the plan are named in the hand-off.

When unsure: Ask. Do not guess.

# Engineering standards: Book Swap

This file is referenced from CLAUDE.md and will be checked in CI with ktlint
(`./gradlew ktlintCheck`). CLAUDE.md holds the short rules the agent loads every session; this
file holds the detail and the review checklists. If the two disagree, fix both in the same commit.
Every team member must be able to explain any line in the app without the agent.

## 1. Project layout

Package: `com.bookswap.app`. One Activity (`MainActivity`); screens are composables.

```
app/src/main/java/com/bookswap/app/
  nav/        Routes.kt (all routes), NavigationState.kt (tab back stacks),
              Navigator.kt (every move), AppNavigation.kt (NavDisplay)
  ui/theme/   Color.kt, Theme.kt, Type.kt, Shape.kt, Spacing.kt
  ui/preview/ ThemePreviews.kt
  auth/       sign in, sign up, profile
  books/      list, details, edit, my books, upload
  map/        map screen, location
  data/       local (Room), remote (Ktor, Firebase), repository
  di/         Metro graph
```

Each feature folder holds `XScreen.kt` (stateless UI), `XRoute.kt` (wires the ViewModel),
`XViewModel.kt` and `XUiState.kt`. Naming: composables are nouns (`BookCard`); ViewModels end
in `ViewModel`; repositories in `Repository`; Room entities in `Entity`; Firestore and API
models in `Dto`. Resource keys are `feature_thing`, for example `books_upload_title`.

## 2. Architecture

- MVVM with unidirectional data flow: state flows down, events flow up.
- One `UiState` per screen, a sealed interface: `Loading`, `Error(message)`, `Content(...)`.
  Empty is `Content` with an empty list and its own message.
- The ViewModel exposes `StateFlow<UiState>` through a private mutable backing property.
  It never holds an Activity, Context or View.
- Screens take state and one `onEvent` lambda. Previews call the stateless content directly.
- Repositories are the only layer that touches Room, Ktor or Firebase. ViewModels talk to repositories.
- Dependencies are provided by Metro. No singletons holding mutable state, no global `var`.
- Room is the source of truth. The UI reads from Room only. Remote data is written into Room,
  and the UI updates from the database flow.
- Lists load incrementally (paging by page or by cursor). Never load all books at once.
- Book photos are cached on disk and tracked in Room, so the app works offline. Coil only
  displays the image; it is not the cache.

## 3. Kotlin

Review checklist (every diff):

1. No `!!`, and no `lateinit` used to silence the compiler.
2. Models are data classes with `val`; states are sealed. No Java-style getters and setters.
3. No `catch (e: Exception)` that swallows or only logs. A catch names what it handles.
4. No `GlobalScope`, `runBlocking` or raw `Thread`. Every coroutine has an owner scope.
5. No scope-function soup (nested `let`, `run`, `apply`).
6. Dates are `Instant`, never Strings, and never compared as Strings.
7. No mutable shared state: no `var` in an `object`.
8. JSON through kotlinx.serialization; no hand-rolled `JSONObject`.
9. Never `removeLast()` or `removeFirst()` on a list; use `removeAt(lastIndex)` or `removeAt(0)`.
   They crash on Android 14 and older, and our `minSdk` is 26.

In a coroutine, never catch `Exception` or use `runCatching` without rethrowing
`CancellationException`. `suspend` alone moves nothing off the main thread: use
`withContext(Dispatchers.IO)` for files, network and database, `Dispatchers.Default` for CPU work.
Use `async` only for parallel work, not `async { }.await()` in a row.

## 4. Compose, state and lists

State checklist:

1. One owner per piece of state, as high as needed and no higher.
2. Typed text and toggles use `rememberSaveable`.
3. No mutable collections in state: `List`, not `MutableList`. Replace, do not mutate.
4. Long lists are lazy (`LazyColumn`), never `Column` with `forEach`.
5. Lazy lists have stable keys (`key = { it.id }`), and `contentType` for mixed rows.
6. No I/O, sorting or filtering in a composable body.
7. Screens take state and lambdas, not repositories.
8. Loading, Empty, Error and Content all exist, with the texts from the UX spec.

For every value, say how long it must live. `remember` survives recomposition; `rememberSaveable`
survives rotation and process death but holds only Bundle types, so save an id and look the
object up again. `derivedStateOf` turns fast-changing state into a slow answer (for example
"show the scroll-to-top button"). A composable body may run any number of times; do no work there
that is not drawing. Use `LaunchedEffect(key)` for one-time work.

## 5. Material 3 and the theme

- Import from `androidx.compose.material3` only.
- One `MaterialTheme` built from a seed color, with a light and a dark scheme. Dynamic color on
  Android 12+ and the seed scheme as the fallback. The seed color and the roles are recorded in
  `docs/ux/DESIGN.md`.
- Spacing comes from `MaterialTheme.spacing` (a CompositionLocal in `ui/theme/Spacing.kt`).
  Shapes from `MaterialTheme.shapes`. Type from `MaterialTheme.typography`.
- Required components: `Scaffold`, top bar, navigation bar, cards, a FAB, a dialog or sheet,
  and snackbars.
- Content on wide screens is at most 600 dp wide and centered. The fix goes in the screen, not
  in the card.
- A color with a hex value outside `ui/theme/Color.kt` is a finding. The allowed literals are
  the sizes of things from the design tokens (icons 20/24 dp, avatar, `ContentMaxWidth`).

UI checklist (every screen):

1. Colors only from `MaterialTheme`.
2. Spacing and sizes from tokens; no fixed height on text.
3. Every string in resources, with its Hebrew.
4. Material 3 imports only.
5. Modifier order: size, clickable, then padding. Use `Card(onClick = ...)` for a tappable card.
6. `start` and `end`; arrows that mirror.
7. Touch targets at least 48 dp; meaningful icons have a description, decorative ones have `null`.
8. Every component has `@ThemePreviews`.

Each screen is checked in dark mode, Hebrew and font size 200%. Screenshots of the main screens in
light, dark and dynamic color go in `docs/screenshots/`.

## 6. Hebrew, RTL and strings

- All user-facing text is in `res/values/strings.xml` (English) and `res/values-he/strings.xml`
  (Hebrew), with the same keys and the same placeholders. Per-app language is on
  (`generateLocaleConfig = true`).
- Use placeholders (`%1$s`), never a sentence glued together in Kotlin. Counts use `plurals`.
- Not translated: log tags, URIs, and anything a user typed (a book title stays as typed).
- Ask a Hebrew speaker to read every new Hebrew string.

## 7. Navigation

Navigation 3 (`androidx.navigation3`), as taught in the course (lecturer's instruction).

1. Routes are `@Serializable` objects or classes that implement `NavKey`, all in `nav/Routes.kt`.
   No string routes, no Navigation Compose (`NavHost`, `NavController`).
2. Routes carry ids (a book id), never objects. The destination loads the data by id.
3. One back stack per bottom-bar tab (each from `rememberNavBackStack`), kept in a
   `NavigationState` class, and one `NavDisplay` that shows the stacks in use. Every move goes
   through one `Navigator` class (`navigate`, `reselect`, `goBack`). Only the app navigation code
   in `nav/AppNavigation.kt` (the `entryProvider`, the bottom bar and `NavDisplay`'s `onBack`)
   calls the Navigator; screens receive lambdas such as `onBookClick(id)`, never a back stack or
   the Navigator.
4. Navigate (change the back stack) only from event handlers (a click, a ViewModel event), never
   in a composable body.
5. The bottom bar switches the current tab through the Navigator. Each tab has its own back stack
   in `NavigationState`, so it returns to where the user was (lesson 6).
6. Dialogs are state in the screen; bottom sheets are `ModalBottomSheet`.
7. Back pops the current tab's stack. At the root of any tab other than the start tab it switches
   to the start tab; at the root of the start tab it leaves the app. Up does the same as Back. The
   `Navigator` has unit tests for these cases.
8. `docs/navigation.md` holds the graph (Mermaid), the start, the tabs, which screens are
   destinations and which are state, and a table of what Back does from each screen. It lists
   every route and changes in the same commit as any new route.
9. No `BackHandler` inside screens: `NavDisplay`'s `onBack` handles system Back and predictive
   back. The only exception is a screen with unsaved changes asking before leaving.
10. `NavKey` keys need the Kotlin serialization plugin. Never add `navigation-compose`.
11. `docs/back-button-test.md` lists the device checks; run it after every navigation change.
12. `navigate()` ignores a key that is already on top of the current stack, so a double tap opens
    a screen once. The `Navigator` has a unit test for it.

## 8. Device, location and permissions

- Photo: the system photo picker (`PickVisualMedia`). It needs no storage permission.
- Location: the fused location provider. Coarse location, one-shot `getCurrentLocation`, cancelled
  in `onStop`, unless SPEC.md says otherwise. Null is a normal answer.
- A permission is requested on a tap, never as a screen opens. There is a rationale screen and a
  "denied twice, open Settings" screen. The rest of the app works when it is denied.
- Every `registerListener` or location request has its stop in the matching callback
  (`LifecycleStartEffect` with `onStopOrDispose`). No Activity or Context in an object.
- Use current APIs only. Name the developer.android.com page for any API you add.
- Device matrix before a PR that touches the device: rotate, Home, Back, deny, deny twice,
  and `adb shell am kill`.

Lifecycle checklist:

1. Every register has its unregister, in the matching callback.
2. No Activity or Context in an object or a static field.
3. The request has a rationale and a denial path.
4. Coarse location unless the spec says fine.
5. Current APIs only.
6. Nothing slow on the main thread.

## 9. Data and network

- Open Library through Ktor only. Send a `User-Agent` with the app name and a contact address.
  Respect the rate limits and cache the answers in Room.
- A book without a cover or a description is normal: show a placeholder, never crash.
- Covers are shown by Coil. The copy of the user's own book photo is stored in Firebase Storage
  and cached in Room as described in section 2.
- Room: the DAO returns `Flow`; entities are separate from DTOs; migrations are written and
  tested when the schema changes.

## 10. Firebase and security

- `google-services.json`, keystores, API keys and `local.properties` are never committed.
  The Maps key lives outside Git. `.gitignore` already blocks these files.
- Firebase Auth gives the user id. Every book stores `ownerId`.
- Firestore and Storage Security Rules: anyone signed in may read; create, update and delete are
  allowed only when the signed-in user is the book's `ownerId` (and the photo's owner). Never
  `allow ... if true`. Test the rules in the emulator or with unit tests.
- The edit and delete buttons are hidden for non-owners, and the rules enforce the same on the server.
- The login stays after the app restarts. Logout clears the local user data.

## 11. Testing

- Pure logic (filtering, mapping, parsing, ViewModel state) has unit tests. Write the examples in
  words first, then the tests, then the code. A test that passes before the code exists tests
  nothing.
- A test checks one behavior with a meaningful assert. Never weaken a test to make it pass.
- Parsing tests use bad input too: a book with no cover, a missing field, malformed JSON.
- `./gradlew test` is green before every PR.
- For every feature, break the logic once on purpose, see the test fail, undo it, and say so in
  the pull request.

## 12. Lint and CI

- ktlint (`./gradlew ktlintCheck`) and `./gradlew test` and `./gradlew assembleDebug` run in
  GitHub Actions on every pull request. CI also checks that `docs/standards.md` exists and is
  referenced from CLAUDE.md.
- A pull request merges to `main` only when CI is green.
- The submitted version is a tagged GitHub release with a signed release APK. The release
  keystore stays outside Git.

## 13. Git and the agentic workflow

The lifecycle for every feature: Spec, Plan, Implement, Review, Test, Release.

1. Spec: the feature is an item in SPEC.md (M, S or UC id).
2. Plan: in plan mode, saved as `docs/plans/<feature>.md`, with the lifecycle and state marked.
3. Implement: on a branch named `feat/<short-name>`, `fix/<short-name>` or `chore/<short-name>`. Small commits with clear messages.
4. Review: the reviewer subagent first (read-only, never shares the builder's context), then a
   teammate, in a pull request.
5. Test: CI on the pull request, and the device matrix when it applies.
6. Release: a tagged release with the signed release APK.

Rules:

- Agents never commit, push or merge. Team members commit, so the history shows who did what.
- Every pull request links the spec item and the plan, lists what was checked, and names the AI
  tool used (see AI_DECLARATION.md).
- Review rotation: A reviews B, B reviews C, C reviews A. Nobody merges their own pull request.
- Each member's commits are under their own name. The history must match `docs/ai-log.md`.
- Every real finding becomes an entry in REVIEW_LOG.md:

```
## N · Short title
Generated:  what the agent produced, with file
Why wrong:  what breaks, and for whom
Found by:   the checklist number, or the test, or the preview
Fix:        what changed
Rule:       the line added to CLAUDE.md or a skill
```

- When the agent repeats a mistake, fix CLAUDE.md, the skill or the agent in the same commit.
- Use any AI tool; verify everything; cite it; own it.

## 14. Skills and agents

- Project skills live in `.claude/skills/<name>/SKILL.md`. Each has a description that says what
  it does and when to use it, steps that explain why, a validate mode that changes nothing, and
  evals that beat the run without the skill. A skill that does not beat the baseline is deleted.
- Agents live in `.claude/agents/<name>.md`. The builder can edit; the reviewer is read-only
  (`disallowedTools: Edit, Write`) and reports findings with id, severity, file:line, rule,
  evidence and fix, then a verdict.
- `.claude/settings.json` is committed and contains no secrets.
- Rules go in CLAUDE.md, steps in skills, roles in agents.

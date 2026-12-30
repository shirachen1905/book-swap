# SPEC – Book Swap

This is the official specification of the app. It is derived from [`docs/product-spec.md`](docs/product-spec.md); if the two disagree, this file wins.
Every requirement has acceptance criteria. Every feature starts from a requirement here, then gets a plan in `docs/plans/`, and only then code.

## 1. Goal

The app lets people give books they have already read to their neighbors, and lets them easily find books to read close to home.
A user uploads a book with a photo, condition and note, and it appears on a map and in a list for everyone nearby.
Book details (author, year, description, cover) are fetched automatically from Open Library.

## 2. Personas

- **A student moving apartments:** wants to pass on textbooks or find them cheaply, close to home.
- **A neighborhood reader:** has a shelf of books at home and looks for books to read without traveling far.

## 3. Functional requirements

The app UI is in Hebrew with RTL support.

### Must

**M1 – Sign up and log in**
- A user signs up and logs in with Firebase Authentication.
- A login error (wrong password, unknown user) shows a clear message.
- After the app is closed and reopened, the user stays logged in.
- Logging out returns to the login screen, and the next launch does not log in automatically.

**M2 – Profile**
- The profile screen shows the user's name and photo.
- Both can be edited, and the change is saved.
- The updated name appears on the book details screen of books she uploaded.

**M3 – Upload a book**
- The user enters a title or ISBN, and the Open Library search runs only when she taps "Search".
- Search results show cover, author and year.
- Choosing a result auto-fills the details (author, year, description, cover).
- If there is no result or the search fails, the user enters title, author and year by hand, and a clear message is shown.
- A photo of her own copy is required, and she must choose a condition (like new, good, worn). A note is optional.
- After saving, the book appears on the map and in the list with status "available".
- A loading indicator is shown during search and upload, and a network error shows a message instead of crashing.

**M4 – Pickup point**
- The default pickup point is the current GPS location.
- The user can drag the pin to another point (for example a street corner).
- The chosen coordinates are saved with the book.

**M5 – My books**
- A screen lists all books the user uploaded.
- Text, condition and photo of a book can be edited; the change is saved and shown on the map and in the list.
- Deleting a book requires confirmation, after which it disappears from the map and list for all users.
- Only the user who uploaded a book can edit or delete it. Other users never see the edit and delete actions, and the rule is also enforced on the server with Firebase Security Rules (Firestore and Storage), so it holds even if someone bypasses the app. The same applies to the book's photo in Storage.

**M6 – Map**
- The map shows a pin for every shared book, so all the shared content is on the map. Reserved and given books are shown in a different style, and can be filtered out (S2).
- After location permission is granted, the map centers on the device GPS location.
- If permission is denied, the map opens on a default location and a clear message is shown.
- Tapping a pin opens the book details screen.

**M7 – List by distance**
- A list screen shows available books sorted from nearest to farthest from the device location.
- The list loads incrementally (pages of about twenty items), and more items load when scrolling to the end.
- A loading indicator is shown while loading.

**M8 – Book details**
- The screen shows the copy photo, cover, author, year, description, condition, note, distance and the owner's name.
- It is reachable from the map and from the list, and receives the book id through navigation.

**M9 – Local cache**
- Books and images (copy photo and cover) are stored in a Room database.
- When opened without network, the list and map show the saved books and images.
- Open Library search results are stored so the same query is not sent twice.

**M10 – Material 3 design**
- The whole UI uses `androidx.compose.material3`, with no dependency on `androidx.compose.material`.
- One theme with light and dark schemes generated from a seed color, following the system setting.
- On Android 12 and above dynamic color is used; older devices fall back to our schemes.
- All text uses Typography roles, with no hard-coded colors or font sizes in screens.
- M3 components are used as the guidelines intend: `Scaffold`, top app bar, navigation bar, cards, FAB, dialogs or bottom sheets, and snackbars.
- Every screen has previews in light and dark. Screenshots of the main screens in light, dark and dynamic color are saved in `docs/screenshots/`.

### Should

**S1 – Book request and status**
- The book details screen has a "Request this book" button.
- The owner sees the request in "My books" and can mark the book as "reserved" or "given".
- The current status appears on the map and in the list.

**S2 – Filtering** by status and distance.

**S3 – Search nearby books** by title or author.

**S4 – Offline mode:** a clear message when the network is unavailable, and the cache is shown.

### Future

- Chat between users
- Notifications about new requests
- ISBN barcode scanning
- User ratings and a wishlist

## 4. Use cases

| # | Use case | Actor | Requirements |
| --- | --- | --- | --- |
| UC1 | Sign up and log in | New or existing user | M1 |
| UC2 | Edit profile | Logged-in user | M2 |
| UC3 | Upload a book to give away | Book owner | M3, M4 |
| UC4 | Find a nearby book | Book seeker | M6, M7 |
| UC5 | View book details | Book seeker | M8 |
| UC6 | Edit and delete a book | Book owner | M5 |
| UC7 | Request a book (Should) | Book seeker, owner | S1 |
| UC8 | Log out | Logged-in user | M1 |

### UC3 – Upload a book to give away

- **Precondition:** the user is logged in.
- **Main flow:**
    1. Taps the add button.
    2. Enters a title or ISBN and taps "Search".
    3. Chooses a result, and the details are filled in.
    4. Photographs her copy, chooses a condition and adds a note.
    5. Chooses a pickup point and saves.
    6. The book appears on the map and in the list with status "available".
- **Alternatives:** no result or a network error, so she enters the details by hand. No camera or location permission, so a message is shown and she can pick a point manually.

### UC4 – Find a nearby book

- **Precondition:** the user is logged in.
- **Main flow:**
    1. Opens the map, which centers on GPS after permission is granted.
    2. Sees available books as pins, and in the list sorted by distance.
    3. Taps a pin or a list item and opens the book details.
- **Alternative:** permission is denied, so the map opens on a default location with a message.

### UC7 – Request a book (Should)

- **Precondition:** the user is logged in and the book is available.
- **Main flow:**
    1. Taps "Request this book" on the details screen.
    2. The owner sees the request in "My books" and marks "reserved" or "given".
    3. The updated status appears for all users.

## 5. Non-functional requirements

- **Architecture:** modular MVVM with `ViewModel`, `StateFlow` and `UiState`. Data through a Repository, dependency injection with Metro.
- **Navigation:** Navigation 3 (`androidx.navigation3`), as taught in the course, with `NavKey` routes that pass ids between screens.
- **Network and storage:** Ktor for Open Library. Room as the local source of truth. Firebase Authentication, Firestore and Storage in the cloud. Coil for images only.
- **Performance:** no network or database work on the main thread.
- **Permissions:** Firebase Security Rules allow a book (and its photo) to be created, edited or deleted only by the user whose id is stored as its owner, and any signed-in user can read. Rules are written and tested in the Firebase console emulator or with unit tests.
- **Secrets:** `google-services.json`, keystores and API keys never go into Git.
- **Testing:** tests for every feature, and CI on every PR with ktlint or detekt.
- **Language:** Hebrew UI with RTL support.
- **Minimum Android version:** `minSdk 26`, so devices below Android 12 use the seed-color fallback (M10).

## 6. Out of scope

Payments, shipping, private messages between users, and a custom server. Server code is not part of the project.

## 7. Decisions awaiting approval

These are proposed defaults the team still needs to confirm:

- Firebase Authentication, Firestore and Storage as the cloud layer.
- Nearby search with a bounding box around the location, sorted by distance on the client.
- A book not found in Open Library is saved from manual entry without API data.
- Verifying Open Library in practice: ISBN lookup, the description field and the cover URL, including Hebrew books, and documenting the results.

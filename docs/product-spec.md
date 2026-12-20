# Product Specification – Book Swap

Date: 15.12.2026 · Team: Shira Chen, Noa Yakobson, Roni Yakobi

## Decisions

Four decisions were made by the team; the rest are proposed defaults awaiting approval.

| Decision | Choice | Source |
| --- | --- | --- |
| Map provider | Google Maps Compose. The key is kept out of Git; we need to check whether a billing account is required | Team |
| Book request | A request button and a book status (available, reserved, given). This is a Should, not a Must | Team |
| Photos | One photo of the user's own copy plus the cover from Open Library, both stored in Room | Team |
| Book location | A point the user picks on the map. Default is the current GPS location, and it can be dragged to a pickup point such as a street corner so the home is not revealed | Team |
| Book not found in Open Library | The user enters title, author and year by hand; the book is saved without API data | Default, to approve |
| Storage and auth | Firebase Authentication for sign-in, Firestore for book data and Firebase Storage for copy photos | Default, to approve |
| Nearby search | The app fetches books in a bounding box around the location and sorts by distance on the client | Default, to approve |
| Language and direction | Hebrew UI with RTL support | Default, to approve |

## Goal, problem and audience

The app lets people give books they have already read to their neighbors, and easily find books to read close to home.

**The problem:** books people have read sit at home with no easy way to pass them on. Selling sites require shipping and payment, and neighborhood groups on social networks are hard to search and do not show the book on a map.

**The solution:** a user uploads a book by title or ISBN, the details (author, year, description, cover) are fetched automatically from Open Library, and the book appears on a map for people nearby.

**Audience and personas:**

- **A student moving apartments:** has textbooks she wants to pass on or find cheaply, and prefers to give and receive books close to home.
- **A neighborhood reader:** has a shelf of books at home and looks for books to read without traveling far.

## Main flows

### 1. Upload a book to give away

1. The user logs in and taps the add button.
2. She enters a title or ISBN; the app searches Open Library and shows results.
3. She chooses a result and the details (author, year, description, cover) are filled in. If there is no result, she enters them by hand.
4. She photographs her copy, chooses a condition (like new, good, worn) and adds a note.
5. She chooses a pickup point on the map and saves. The book is added to the map and list with status "available".

### 2. Find a nearby book

1. The user opens the map, which centers on her GPS location after permission is granted.
2. Available books near her appear as pins, and in a list screen sorted by distance.
3. Tapping a pin or a list item opens the book details: photo, cover, author, description, condition, note, distance and owner name.

### 3. Request a book (Should)

1. The user taps "Request this book" on the details screen.
2. The owner sees the request in the "My books" screen and can mark the book "reserved" or "given".
3. The current status appears on the map and list for all users.

### 4. Manage my books

The user sees all books she uploaded, can edit text, condition and photo, and can delete a book.

Only the user who uploaded a book can edit or delete it. Other users do not see the edit and delete actions, and the rule is also enforced on the server with Firebase Security Rules (Firestore and Storage), so it holds even if someone bypasses the app. Each book stores its owner's id (`ownerId`), and the rules allow writes and deletes only when the signed-in user is that owner.

## Screen map

![Screen map: all main screens are reachable from one navigation bar after login](screen-map.png)

After login all main screens are reachable from the bottom navigation bar (map, list, my books, profile). Book details opens from the map or the list. Adding a book includes an Open Library search and picking a pickup point on the map. The book request screen is a Should. The screen map has 11 screens.

## Data model

Three objects in the cloud (Firestore), and books are cached locally in Room.

### User (`User`)

| Field | Description |
| --- | --- |
| `id` | Id from Firebase Authentication |
| `displayName` | The user's name, editable |
| `photoUrl` | Profile photo in Firebase Storage, editable |

### Book (`Book`)

| Field | Description | Source |
| --- | --- | --- |
| `id` | Book id | The app |
| `ownerId` | The owner of the book | The app |
| `title`, `author`, `firstPublishYear` | Basic details | Open Library, or manual entry |
| `isbn`, `description` | Identifier and description | Open Library, or manual entry |
| `coverUrl` | Official cover | Open Library |
| `photoUrl` | Photo the user took of her copy | Firebase Storage |
| `condition` | Condition: like new, good, worn | The user |
| `note` | Free-text note | The user |
| `latitude`, `longitude` | Pickup point the user chose on the map | The user |
| `status` | available, reserved, given | The app |
| `createdAt`, `updatedAt` | Creation and update times | The server |

### Book request (`BookRequest`, Should)

| Field | Description |
| --- | --- |
| `id`, `bookId` | Request id and the requested book |
| `requesterId` | The user who requested |
| `status` | pending, approved, declined |
| `createdAt` | Creation time |

### Local cache in Room

The cache must hold both objects and images, per course requirements: a books table, an images table (copy photo and cover, as bytes or as files), and a table of Open Library search results so the same query is not sent again.

## Open Library

Based on the [developer page](https://openlibrary.org/developers/api). It is used with Ktor in a single data layer (Repository).

| When | What is fetched | What is shown |
| --- | --- | --- |
| Upload: the user enters a title or ISBN and taps "Search" | A list of results from `search.json` | A list of books with cover, author and year |
| A result is chosen | The full work record (`/works/{id}.json`) for the description | The upload form is filled in automatically |
| Book details screen | The cover from the local cache | The cover next to the copy photo |

**Fair-use rules:**

- Send a request only when the user taps "Search", not while typing.
- Store results in Room and do not send the same request again.
- Requests carry a User-Agent that includes the app name and contact details, as the service asks.
- No bulk downloads of data.
- If the search fails or the book is not found, the user enters the details by hand and sees a clear message, not a blocking error.

**To verify in practice before writing code:** how to search by ISBN, which field returns the description, and what the cover URL is. The page does not specify these, so real queries must be run (including Hebrew books) and documented here.

## Map and GPS

This is a course requirement for teams of three or more, and it applies to our team. The provider is Google Maps Compose.

- **All shared content on the map:** every book in the system appears as a pin; books with status "reserved" or "given" are shown in a different style and can be filtered out.
- **Every book is linked to a location:** the pickup point is saved with the book as `latitude` and `longitude`.
- **Device GPS location:** after the location permission request, the map centers on the user and the list is sorted by distance from her. If permission is denied, the map opens on a default location with a clear message.
- **Tapping a pin:** opens the book details screen.
- **Choosing a pickup point:** the default is the current GPS location, and the user can drag the pin elsewhere so the home address is not revealed.
- **Maps key:** kept out of Git (for example in `local.properties`) and injected at build time. We need to check whether a Google Cloud billing account is required, and leave setup instructions in `README.md` for the lecturer who will run the app.
- **Design:** all UI around the map uses Material 3 (location button, book card in a bottom sheet).

## Technical requirements

Based on the final project brief and the course material.

- **Architecture:** modular MVVM. Each screen has a `ViewModel` with `StateFlow` and `UiState`, and data comes from a Repository.
- **Dependency injection:** Metro.
- **Navigation:** Navigation 3 (`androidx.navigation3`), as taught in the course, with `NavKey` routes that pass the book id between screens.
- **Network:** Ktor, for Open Library calls.
- **Auth and cloud:** Firebase Authentication (sign up, login, persistent login, logout), Firestore for book data and Firebase Storage for images. Server code is not graded.
- **Local storage:** Room, caching objects and images. Local storage is the source of truth for the screen, and the network updates it. Firebase's own offline persistence does not count as local storage for the course.
- **Images:** loading and display with Coil (allowed for images only), and storage in Room.
- **Incremental loading:** the book list loads in pages of about twenty items, and more arrive when the user scrolls to the end.
- **No main-thread blocking:** all network and database work is asynchronous, and a loading indicator is shown wherever the user waits.
- **Design:** Material 3 only (`androidx.compose.material3`), one theme for light and dark, dynamic color on Android 12 and above, and Typography with no hard-coded colors or font sizes in screens.
- **Tests and CI:** tests for every feature, and CI on every PR with ktlint or detekt.
- **Secrets:** `google-services.json`, keystores and API keys are never committed to Git.

## Requirements by priority

This list becomes `SPEC.md` with acceptance criteria for each requirement.

### Must

- [ ] Sign up and log in with Firebase Authentication, login that persists to the next launch, and logout
- [ ] A profile screen with photo and name, both editable
- [ ] Upload a book: Open Library search, automatic filling of details, manual entry when the book is not found, a photo the user took, condition and note
- [ ] Choose a pickup point on the map
- [ ] A "My books" screen with editing and deleting a book (text and photo)
- [ ] A map showing all books, the device GPS location, and tapping a pin opens a details screen
- [ ] A list of books sorted by distance, with incremental loading
- [ ] A book details screen with photo, cover, author, description, condition, note, distance and owner name
- [ ] A Room cache of books and images, and loading indicators wherever needed
- [ ] Material 3 design with light, dark and dynamic color

### Should

- [ ] Book request and status (available, reserved, given)
- [ ] Filter books by status and distance
- [ ] Search nearby books by title or author
- [ ] A clear message when the network is unavailable, and an offline mode that shows the cache

### Future

- Chat between users
- Notifications about new requests
- ISBN barcode scanning
- User ratings and a wishlist

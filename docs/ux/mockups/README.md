# Clickable mockups

Mockups of the Book Swap screens, generated with Node (nothing to install). They follow the team's
mockup guide, adapted to this project:

| In the general guide | Here |
| --- | --- |
| Desktop page, 1280 px, side menu | Phone, 412 px, bottom navigation bar |
| English, left to right | Hebrew, right to left |
| Details open in a side drawer | Full screen forms; a dialog only for confirming a delete |
| Sortable tables | Cards with filter chips |
| One look | Every frame in light and in dark |
| Frames named by user story | Frames named by use case: `Screen name · UC` |
| Colors typed into `lib.js` | Colors read from [`../DESIGN.md`](../DESIGN.md) |

## Commands

```
node build.js    # writes project/ and checks the templates
node test.js     # plays the flows without a browser
node serve.js    # http://localhost:4173/Main.dc.html
```

`project/` is generated and not committed; run `node build.js` to create it. Change `lib.js` (look and components) or `screens-*.js` (screens), never `project/`.

## Screens

| Screen | Use case | Spec | Main action | State |
| --- | --- | --- | --- | --- |
| My books | UC6 | M5 | Add a book | built |
| Add book: search | UC3 | M3 | Search | built |
| Add or edit book: details | UC3, UC6 | M3, M5 | Publish the book | built |
| Pickup point | UC3 | M4 | Confirm the point | built |
| Delete book | UC6 | M5 | Delete the book | built |
| Log in, sign up | UC1 | M1 | Log in | built |
| Map, and location denied | UC4 | M6 | Open a book | built |
| List by distance | UC4 | M7, S2, S3 | Open a book | built |
| Book details | UC5, UC7 | M8, S1 | Request this book | built |
| Requests for my book | UC7 | S1 | Mark as reserved | built |
| Profile, log out | UC8 | M1, M2 | Edit profile | built |
| Edit profile | UC2 | M2 | Save | built |

## Structure

The whole app is one component, so a book added in one screen also appears on the map and in the list.
Each frame starts that component in another state. One file per area: `screens-account.js`,
`screens-nearby.js`, `screens-mybooks.js`; `screens.js` joins them and places the frames on a Light
page and a Dark page. Frames do not share data with each other, and a reload resets them.

Canvas values are wrapped in an extra `span`, so never style a bare `span` in CSS. `serve.js` does the same.

## Simulated

Log in accepts any valid email and a password of 6 characters (`unknown@example.com` shows the error).
Open Library results, the photo, the location, the map and the requests are made up. All books and people are fictional.

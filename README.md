# ReelRead

**Discover, review, and save your favorite movies and books in one place.**

## About the Project

ReelRead is a cross-platform mobile application built with React Native and Expo for an academic group project. It lets users discover and search movies and books, open detailed pages, manage Favorites, write and manage Reviews, view local profile counts and saved reviews, and share items using the native share sheet.

## Implemented Features

- **Authentication UI (Local Demo Only):** Dark-themed Login and Register screens with inline validation and persisted session state. No backend is connected, and passwords are never stored or verified.
- **Home Discovery:**
  - Horizontal **Popular Movies** list fetched from TMDB.
  - Horizontal **Explore Books** list fetched from Open Library daily trending works.
  - Loading indicators, readable error messages with Retry buttons, empty states, and missing-image/missing-rating fallbacks.
- **Search (Movies & Books):**
  - Movies / Books segmented selector switching between TMDB and Open Library search.
  - Favorite toggle directly on search cards, safe rating formatting, cover/poster placeholders, retry on error, and empty-result states.
  - iOS keyboard dismissal via tapping outside, pressing the Search/return key, switching tabs, or dragging results.
- **Details (Generic for Movies & Books):**
  - Displays poster/cover (with fallback placeholder), `MOVIE` / `BOOK` badge, title, rating on each API's native scale (`/ 10` for TMDB, `/ 5` for Open Library), release date / year, authors (for books), and genres / subjects when available.
  - Fetches full book descriptions and subjects from Open Library (`/works/{id}.json`) when not already present.
  - **Add to Favorites / Favorited** toggle and native **Share** button (using React Native `Share`, including a TMDB or Open Library link when valid).
  - Shows the current user's saved review with **Edit** and **Delete** buttons, or a **Write a Review** button.
- **Favorites:**
  - Supports both movies and books using unique `${type}:${id}` keys to prevent ID collisions.
  - Persisted locally on the device via Zustand `persist` + AsyncStorage.
  - Includes **All / Movies / Books** filter tabs with counts, item removal, navigation to Details, and filter-specific empty states.
- **Reviews:**
  - 1–5 star rating selector and written review form with validation (rating required, non-empty, minimum 5 characters).
  - Supports adding, editing, and deleting reviews, persisted locally via Zustand `persist` + AsyncStorage.
- **Profile:**
  - Displays avatar initial, name, email, real **Favorites** and **Reviews** counts, and a list of saved reviews.
  - Tapping **Favorites** opens the Favorites tab; tapping a saved review opens that movie or book's Details screen.
  - Includes Account Information, About ReelRead, and **Logout**.

## APIs Used

1. **TMDB API (Movies)**
   - Base URL: `https://api.themoviedb.org/3`
   - Used for `GET /movie/popular` and `GET /search/movie`.
   - Requires a **personal TMDB API Read Access Token** stored locally in `.env` as `EXPO_PUBLIC_TMDB_ACCESS_TOKEN`.
   - Never hard-code or commit your TMDB token.
2. **Open Library API (Books)**
   - Base URL: `https://openlibrary.org`
   - Used for `GET /trending/daily.json`, `GET /search.json`, and `GET /works/{id}.json`.
   - Cover images are loaded from `https://covers.openlibrary.org/b/id/{cover_i}-{size}.jpg`.
   - Does **not** require the TMDB token.

## Local Data & Demo Authentication

- **Local Persistence:** Auth session (`reelread-auth-storage`), Favorites (`reelread-favorites-storage`), and Reviews (`reelread-reviews-storage`) are stored locally on the device using **Zustand `persist`** and **AsyncStorage**.
- **Per-Email Separation (Demo Convenience Only):** Favorites and reviews are filtered by normalized email so switching demo logins separates local lists on the same device. This is **not** secure multi-user storage.
- **Demo Authentication Limitation:** Login and Register are local UI demos only. There is no backend server, no real account creation, no credential verification, and passwords are never saved.

## Tech Stack

From `package.json`:

| Technology | Version / Role |
|---|---|
| Expo | `~58.1.4` — development and bundling platform |
| React | `19.3.0` — UI library |
| React Native | `0.88.2` — cross-platform mobile framework |
| JavaScript | Main programming language |
| `@react-navigation/native` | `^7.5.4` — navigation container and theme |
| `@react-navigation/native-stack` | `^7.21.3` — stack navigators |
| `@react-navigation/bottom-tabs` | `^7.23.0` — bottom tab navigator |
| `react-native-safe-area-context` | `~5.11.1` — safe area support |
| `react-native-screens` | `~4.31.0` — native screen optimization |
| `zustand` | `^5.1.0` — global state management + `persist` middleware |
| `@react-native-async-storage/async-storage` | `2.2.0` — on-device persistence |
| `axios` | `^1.22.0` — HTTP client for TMDB and Open Library |
| `expo-status-bar` | `~58.0.6` — status bar control |

## Project Structure

```text
ReelRead/
├── App.js
├── app.json
├── index.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
├── LICENSE
├── README.md
├── assets/
│   ├── android-icon-background.png
│   ├── android-icon-foreground.png
│   ├── android-icon-monochrome.png
│   ├── favicon.png
│   ├── icon.png
│   └── splash-icon.png
├── components/
│   └── MediaPoster.js
├── navigation/
│   ├── AuthNavigator.js
│   ├── MainNavigator.js
│   ├── MainTabNavigator.js
│   └── RootNavigator.js
├── screens/
│   ├── auth/
│   │   ├── LoginScreen.js
│   │   └── RegisterScreen.js
│   ├── details/
│   │   └── DetailsScreen.js
│   ├── main/
│   │   ├── FavoritesScreen.js
│   │   ├── HomeScreen.js
│   │   ├── ProfileScreen.js
│   │   └── SearchScreen.js
│   └── reviews/
│       └── ReviewScreen.js
├── services/
│   ├── bookService.js
│   └── movieService.js
├── store/
│   ├── authStore.js
│   ├── favoritesStore.js
│   └── reviewsStore.js
└── utils/
    └── media.js
```

## Architecture & Data Flow

```text
Screens -> Services (movieService / bookService) -> TMDB / Open Library REST APIs
Screens -> Zustand Stores (authStore / favoritesStore / reviewsStore) -> AsyncStorage
```

- **`App.js` -> `RootNavigator.js`** reads `isAuthenticated` and `hasHydrated` from `authStore` and switches between `AuthNavigator` (`Login`, `Register`) and `MainNavigator` (`MainTabs`, `Details`, `Review`).
- **`services/movieService.js`** and **`services/bookService.js`** normalize API responses into a shared media shape (`key`, `type`, `id`, `title`, `imageUrl`, `largeImageUrl`, `rating`, `ratingScale`, `year`, `releaseDate`, `overview`, `authors`, `genres`) before data reaches screens or stores.
- **`store/favoritesStore.js`** and **`store/reviewsStore.js`** store minimal media snapshots keyed by `${type}:${id}` so favorites and reviews survive app restarts and can reopen Details offline.
- **`components/MediaPoster.js`** handles missing URLs and failed network image loads consistently.
- **`utils/media.js`** centralizes key generation, email normalization, media snapshots, safe rating formatting, date formatting, and TMDB/Open Library share URL construction.

## Prerequisites

- **Node.js** and **npm**
- **Expo Go** installed on a physical iOS or Android device
- A **TMDB account** with an **API Read Access Token** (the long JWT-like token, not the shorter API Key)

## Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/TouiTi46/ReelRead.git
   ```
2. Open the project folder:
   ```bash
   cd ReelRead
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Copy `.env.example` to `.env`:
   - Windows PowerShell:
     ```powershell
     Copy-Item .env.example .env
     ```
   - macOS / Linux:
     ```bash
     cp .env.example .env
     ```
5. Open `.env` and replace the placeholder with your personal TMDB **API Read Access Token**:
   ```env
   EXPO_PUBLIC_TMDB_ACCESS_TOKEN=your_tmdb_read_access_token_here
   ```
   Do **not** commit `.env` (it is already listed in `.gitignore`).
6. Start the Expo development server (use `--clear` after changing `.env`):
   ```bash
   npx expo start --clear
   ```
7. Scan the QR code with **Expo Go** on your phone. Your phone and computer should normally be on the same Wi-Fi network (if your network blocks local discovery, try `npx expo start --tunnel`).

## Available Scripts

Only the following scripts are configured in `package.json`:

```json
{
  "start": "expo start",
  "android": "expo start --android",
  "ios": "expo start --ios",
  "web": "expo start --web"
}
```

> Note: There are currently no `lint`, `typecheck`, or automated `test` scripts configured in `package.json`.

## Current Limitations

- Authentication is a local demo only (no real backend, no password storage/verification, no cloud account sync).
- Favorites and reviews are stored only on the current device in AsyncStorage.
- Movie details currently display basic TMDB fields returned by list/search endpoints (no cast, runtime, trailer, or extra `/movie/{id}` call).
- Book trending results from Open Library (`/trending/daily.json`) do not include `ratings_average`, so Home book cards display publication year when no rating is present.
- Search does not currently include debounced live search or pagination.
- No profile editing or settings screen.

## Possible Future Improvements

- Real backend authentication and cloud sync for favorites/reviews.
- Additional TMDB details (genres, runtime, cast, trailer) and Open Library edition details (page count, publisher).
- Search debounce, pagination, and advanced filtering/sorting.
- Automated tests, linting, and profile editing.

## Team

- *Team member names and roles have not been added yet.*
  - Member 1 — Role
  - Member 2 — Role
  - Member 3 — Role
  - Member 4 — Role
  - Member 5 — Role

## Screenshots Checklist

Capture these real screenshots from the app before finalizing the presentation/submission:

- [ ] Login / Register (dark theme + demo notice)
- [ ] Home (Popular Movies + Explore Books rows)
- [ ] Search — Movies results
- [ ] Search — Books results
- [ ] Movie Details (poster, rating, Favorites, Share, saved review)
- [ ] Book Details (cover, author, subjects, description, Favorites, Share)
- [ ] Favorites (All / Movies / Books filter tabs)
- [ ] Write / Edit Review screen
- [ ] Profile (Favorites & Reviews counts + saved reviews list)

---

*ReelRead — Movies and Books in one place.*

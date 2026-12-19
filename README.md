# ReelRead

**Discover, Review and Share Your Favorite Books and Movies.**

## 📖 About the Project

ReelRead is a mobile application developed with React Native and Expo. It allows users to discover books and movies, explore their details, write reviews, rate content, and manage their favorite items.

The project aims to provide a simple and user-friendly platform where readers and movie enthusiasts can organize and share their interests.

## ✨ Features

- **Authentication:** Login and registration screens.
- **Home:** Discover books and movies.
- **Search:** Search for books and movies.
- **Details:** View detailed information about selected content.
- **Favorites:** Save and manage favorite books and movies.
- **Reviews:** Rate and write reviews.
- **Profile:** Manage user profile and account.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo | Development and testing environment |
| JavaScript | Programming language |
| React Navigation | Application navigation |
| Zustand | Global state management |
| AsyncStorage | Local data persistence |
| Axios | HTTP requests |
| TMDB API | Movie information |
| Open Library API | Book information |
| Git & GitHub | Version control and collaboration |

## 📂 Project Structure

```text
ReelRead/
│
├── navigation/
│   ├── AuthNavigator.js
│   ├── MainNavigator.js
│   ├── MainTabNavigator.js
│   └── RootNavigator.js
│
├── screens/
│   ├── auth/
│   │   ├── LoginScreen.js
│   │   └── RegisterScreen.js
│   │
│   ├── main/
│   │   ├── HomeScreen.js
│   │   ├── SearchScreen.js
│   │   ├── FavoritesScreen.js
│   │   └── ProfileScreen.js
│   │
│   ├── details/
│   │   └── DetailsScreen.js
│   │
│   └── reviews/
│       └── ReviewScreen.js
│
├── services/
├── store/
│   └── authStore.js
│
├── theme/
│
├── App.js
└── README.md
```

##  Installation and Setup

### 1. Clone the repository

```bash
git clone https:/TouiTi46/github.com//ReelRead.git
```

### 2. Navigate to the project directory

```bash
cd ReelRead
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the Expo development server

```bash
npx expo start
```

You can then run the application on an Android emulator or a compatible mobile device.

##  Navigation Architecture

ReelRead uses React Navigation with two main navigation systems:

- **Stack Navigator:** Handles authentication, content details, and reviews.
- **Bottom Tab Navigator:** Provides access to Home, Search, Favorites, and Profile.

##  APIs

- **TMDB API:** Provides movie information, posters, and related content.
- **Open Library API:** Provides book information and search functionality.

API keys and secrets should be stored securely and must not be committed to the GitHub repository.

##  Team

This project is developed by a team of five students as part of an academic group project.

##  Project Objectives

- Develop a cross-platform mobile application.
- Understand React Native architecture and components.
- Implement navigation between multiple screens.
- Manage global application state.
- Integrate external REST APIs.
- Practice collaborative development using Git and GitHub.

## 📌 Project Status

**In Development**

More features and improvements will be added as development progresses.

---

*ReelRead — Your world of books and movies, in one place.*

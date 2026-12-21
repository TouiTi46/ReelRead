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

## 🛠️ Technologies & Dependencies

### Core Technologies
- **React Native** – Mobile application framework.
- **Expo** – Development and build platform.
- **JavaScript** – Main programming language.

### Navigation
- `@react-navigation/native` – Navigation container.
- `@react-navigation/native-stack` – Stack navigation.
- `@react-navigation/bottom-tabs` – Bottom tab navigation.
- `react-native-screens` – Native screen optimization.
- `react-native-safe-area-context` – Safe area management.

### State Management & Storage
- `zustand` – Global state management.
- `@react-native-async-storage/async-storage` – Local persistent storage.

### API & Networking
- `axios` – HTTP client for API requests.
- **TMDB API** – Movie data and discovery.
- **Open Library API** – Book data and discovery (planned).

### Installation

Install all project dependencies using:

```bash
npm install
```

Install Expo-compatible native dependencies using:

```bash
npx expo install
```

Start the development server:

```bash
npx expo start
```

### Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_TMDB_ACCESS_TOKEN=your_tmdb_token
```

Never commit your `.env` file or expose your API credentials in GitHub.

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

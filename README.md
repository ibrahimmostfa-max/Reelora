# Reelora

A modern, light-themed Movies & TV Shows discovery web application built with **React (Vite)**, **Tailwind CSS**, **React Router DOM v6**, **Lucide React**, and the **TMDB Open API**.

## Features

- **Home (`/`)**: Full-width trending Hero Banner with slide navigation and horizontal scrollable carousels (*Trending Now*, *Popular Movies*, *Top Rated Movies*, *Popular TV Shows*, *Airing Today*).
- **Movies (`/movies`) & TV Shows (`/tv`)**: Genre filtering, sorting (*Popularity*, *Top Rated*, *Release Date*), and *Load More* pagination.
- **Search (`/search`)**: Live debounced multi-search across movies and TV shows with URL query sync, suggestion chips, and empty/no-results states.
- **Details (`/movie/:id` & `/tv/:id`)**: Backdrop header, poster, genres, runtime/seasons, ratings, top 10 cast carousel, responsive official YouTube trailer modal, similar/recommended titles, and Watchlist/Favorites toggles.
- **Watchlist (`/watchlist`)**: Persistent `localStorage`-backed Watchlist & Favorites with `All` / `Movies` / `TV Shows` tabs and quick item removal.
- **Polished Light UI**: Crisp off-white canvas (`#F8FAFC`), elevated white cards (`#FFFFFF`), frosted-glass navigation bar, light shimmer skeletons, graceful poster/profile fallbacks, and retryable error banners.

## Prerequisites

- **Node.js** 18+ and **npm**
- A free **TMDB API Key** from [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)

## Setup & Installation

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure your TMDB API key:**

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   Open `.env` and add your TMDB v3 API key (or v4 Read Access Token):

   ```env
   VITE_TMDB_API_KEY=your_tmdb_api_key_here
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Build for production:**

   ```bash
   npm run build
   npm run preview
   ```

## Project Structure

```text
src/
├── components/
│   ├── ErrorBanner.jsx
│   ├── Footer.jsx
│   ├── HeroBanner.jsx
│   ├── MediaCard.jsx
│   ├── MediaCarousel.jsx
│   ├── MediaCatalogPage.jsx
│   ├── Navbar.jsx
│   ├── SkeletonCard.jsx
│   └── TrailerModal.jsx
├── context/
│   └── WatchlistContext.jsx
├── hooks/
│   ├── useDebounce.js
│   └── useLocalStorage.js
├── pages/
│   ├── DetailsPage.jsx
│   ├── HomePage.jsx
│   ├── MoviesPage.jsx
│   ├── NotFoundPage.jsx
│   ├── SearchPage.jsx
│   ├── TVShowsPage.jsx
│   └── WatchlistPage.jsx
├── services/
│   └── tmdb.js
├── App.jsx
├── index.css
└── main.jsx
```

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

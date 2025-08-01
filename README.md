# CineGuru Movie Aggregator (Legal)

## Overview
Simple movie aggregator that shows trending movies using TMDB API. Does NOT host any pirated content. It fetches metadata and trailers from TMDB.

## Setup

1. Clone or unzip the project.
2. Copy `.env.example` to `.env` and set your TMDB_API_KEY (get one from https://www.themoviedb.org/).
   ```
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run:
   ```bash
   npm start
   ```
5. Open `http://localhost:3000` in your browser.

## Features
- Trending movies (weekly) from TMDB
- Detail page with trailer and metadata
- Client-side search filtering
- Responsive UI (Hindi language labels)

## Notes
- To extend: add search endpoint, genre filters, caching, SEO-friendly routing.



## Added features in updated version
- TMDB-style Navbar with Movies / TV Shows / People / Search.  
- Layout wrapper (`layout.ejs`) to keep consistent header/nav/footer.  
- Routes: `/movies/:filter`, `/tv/:filter`, `/people/popular`, `/search`.  
- Search multi-type (movie/tv/person) results.  
- Updated index and movie templates to use layout and handle different media types.


## Infinite Scroll
- Trending and movie listing pages now support infinite scroll via `/api/trending` and `/api/movies/:filter`.  
- Frontend automatically loads more when you scroll near bottom.  


require('dotenv').config();
const express = require('express');
const axios = require('axios');
const expressLayouts = require('express-ejs-layouts');
const app = express();
const PORT = process.env.PORT || 3000;
const TMDB_API_KEY = process.env.TMDB_API_KEY || '';

if (!TMDB_API_KEY) {
  console.warn('⚠️ TMDB_API_KEY not set. Copy .env.example to .env and set your API key.');
}

app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout');
app.use(express.static('public'));

// core fetch helpers
async function fetchTrending(page = 1) {
  const url = 'https://api.themoviedb.org/3/trending/movie/week';
  const resp = await axios.get(url, { params: { api_key: TMDB_API_KEY, page } });
  return resp.data;
}

async function fetchMovieDetail(id) {
  const url = `https://api.themoviedb.org/3/movie/${id}`;
  const resp = await axios.get(url, {
    params: { api_key: TMDB_API_KEY, append_to_response: 'videos' },
  });
  return resp.data;
}

async function fetchList(type, filter, page = 1) {
  const url = `https://api.themoviedb.org/3/${type}/${filter}`;
  const resp = await axios.get(url, { params: { api_key: TMDB_API_KEY, page } });
  return resp.data;
}

// server-rendered pages
app.get('/', async (req, res) => {
  try {
    const data = await fetchTrending();
    res.render('index', { movies: data.results, title: 'Trending Movies' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to fetch trending movies');
  }
});

app.get('/movies/:filter', async (req, res) => {
  try {
    const filter = req.params.filter;
    const mapping = {
      'popular': 'popular',
      'now-playing': 'now_playing',
      'upcoming': 'upcoming',
      'top-rated': 'top_rated',
    };
    const tmdbFilter = mapping[filter] || 'popular';
    const data = await fetchList('movie', tmdbFilter);
    res.render('index', { movies: data.results, title: `Movies - ${filter.replace('-', ' ')}` });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching movies');
  }
});

app.get('/tv/:filter', async (req, res) => {
  try {
    const filter = req.params.filter;
    const mapping = {
      'popular': 'popular',
      'airing-today': 'airing_today',
      'on-the-air': 'on_the_air',
      'top-rated': 'top_rated',
    };
    const tmdbFilter = mapping[filter] || 'popular';
    const data = await fetchList('tv', tmdbFilter);
    res.render('index', { movies: data.results, title: `TV Shows - ${filter.replace('-', ' ')}` });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching TV shows');
  }
});

app.get('/people/popular', async (req, res) => {
  try {
    const data = await fetchList('person', 'popular');
    const transformed = data.results.map(p => ({ ...p, media_type: 'person' }));
    res.render('index', { movies: transformed, title: 'Popular People' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching people');
  }
});

app.get('/search', async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.redirect('/');
    const resp = await axios.get('https://api.themoviedb.org/3/search/multi', {
      params: { api_key: TMDB_API_KEY, query: q }
    });
    const results = resp.data.results || [];
    res.render('index', { movies: results, title: `Search: ${q}` });
  } catch (err) {
    console.error(err);
    res.status(500).send('Search failed');
  }
});

app.get('/movie/:id', async (req, res) => {
  try {
    const movie = await fetchMovieDetail(req.params.id);
    res.render('movie', { movie, title: movie.title });
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to fetch movie detail');
  }
});

// Infinite scroll APIs
app.get('/api/trending', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const data = await fetchTrending(page);
    res.json({
      results: data.results || [],
      page: data.page,
      total_pages: data.total_pages
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch trending' });
  }
});

app.get('/api/movies/:filter', async (req, res) => {
  try {
    const filter = req.params.filter;
    const page = parseInt(req.query.page) || 1;
    const mapping = {
      'popular': 'popular',
      'now-playing': 'now_playing',
      'upcoming': 'upcoming',
      'top-rated': 'top_rated',
    };
    const tmdbFilter = mapping[filter] || 'popular';
    const data = await fetchList('movie', tmdbFilter, page);
    res.json({
      results: data.results || [],
      page: data.page,
      total_pages: data.total_pages
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

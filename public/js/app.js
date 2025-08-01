
document.addEventListener('DOMContentLoaded', function(){
  const grid = document.getElementById('grid');
  if (!grid) return;
  const loader = document.createElement('div');
  loader.textContent = 'Loading...';
  loader.style.textAlign = 'center';
  loader.style.padding = '16px';
  let currentPage = 1;
  let totalPages = Infinity;
  let loading = false;

  function getApiUrl(page) {
    // default trending
    const path = window.location.pathname.toLowerCase();
    if (path.startsWith('/movies/')) {
      // extract filter slug
      const parts = path.split('/');
      const filter = parts[2] || 'popular';
      return `/api/movies/${filter}?page=${page}`;
    }
    return `/api/trending?page=${page}`;
  }

  async function loadMore() {
    if (loading) return;
    if (currentPage >= totalPages) return;
    loading = true;
    currentPage += 1;
    grid.appendChild(loader);
    try {
      const resp = await fetch(getApiUrl(currentPage));
      if (!resp.ok) throw new Error('Network error');
      const data = await resp.json();
      totalPages = data.total_pages;
      renderMovies(data.results);
    } catch (e) {
      console.error('Load more failed', e);
    } finally {
      loading = false;
      if (loader.parentElement) loader.parentElement.removeChild(loader);
    }
  }

  function renderMovies(movies) {
    if (!movies || !movies.length) return;
    movies.forEach(m => {
      const card = document.createElement('div');
      card.className = 'movie-card';
      const titleText = m.title || m.name || 'Untitled';
      const year = (m.release_date && m.release_date.slice(0,4)) || (m.first_air_date && m.first_air_date.slice(0,4)) || 'N/A';
      const rating = (m.vote_average != null) ? m.vote_average.toFixed(1) : '0.0';
      const posterPath = m.poster_path || m.backdrop_path;
      const imgSrc = posterPath
        ? `https://image.tmdb.org/t/p/w300${posterPath}`
        : 'https://via.placeholder.com/300x450?text=No+Image';

      // decide detail link
      let detailHref = '#';
      if (m.media_type === 'movie' || (!m.media_type && m.id)) {
        detailHref = `/movie/${m.id}`;
      } else if (m.media_type === 'tv') {
        detailHref = `/tv/${m.id}`;
      }

      card.innerHTML = `
        <a href="${detailHref}">
          <img class="poster" src="${imgSrc}" alt="${titleText} poster"/>
        </a>
        <div class="info">
          <div class="title">${titleText}</div>
          <div class="meta"><span>${year}</span> • ⭐ ${rating}</div>
          ${m.media_type === 'movie' ? `<a class="watch-btn" href="/movie/${m.id}">Details</a>` : ''}
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // infinite scroll trigger
  window.addEventListener('scroll', function(){
    const threshold = 300; // px from bottom
    if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - threshold)) {
      loadMore();
    }
  });
});

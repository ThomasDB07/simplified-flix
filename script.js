// ===== Settings =====
// The OMDb API gives us movie data. We add the search word to the end of this URL.
const API_URL = "https://www.omdbapi.com/?apikey=9856956f";

// ===== Grab the elements we need from the HTML =====
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const resultsInfo = document.getElementById("resultsInfo");
const moviesGrid = document.getElementById("moviesGrid");

// We keep the movies from the last search here,
// so the sort dropdown can re-order them without calling the API again.
let currentMovies = [];

// ===== 1. Fetch movies from the API =====
async function searchMovies(query) {
  showLoading();
  showSearchTerm(query);

  try {
    // encodeURIComponent makes words with spaces or symbols safe to put in a URL
    const response = await fetch(`${API_URL}&s=${encodeURIComponent(query)}`);
    const data = await response.json();

    // OMDb answers with Response: "False" when nothing is found (e.g. "Movie not found!")
    if (data.Response === "False") {
      currentMovies = [];
      showMessage(data.Error);
      return;
    }

    currentMovies = data.Search; // an array of movie objects
    renderMovies();
  } catch (error) {
    // This runs if the internet is down or the request fails
    console.error(error);
    currentMovies = [];
    showMessage("Something went wrong. Please try again.");
  }
}

// ===== 2. Sort the movies based on the dropdown =====
function getSortedMovies() {
  // [...currentMovies] makes a copy, so "Default" can always go back to the API's order
  const movies = [...currentMovies];
  const sortValue = sortSelect.value;

  if (sortValue === "a-z") {
    movies.sort((a, b) => a.Title.localeCompare(b.Title));
  } else if (sortValue === "z-a") {
    movies.sort((a, b) => b.Title.localeCompare(a.Title));
  } else if (sortValue === "newest") {
    // parseInt turns "2012" (or a series range like "2011–2019") into the number 2012 / 2011
    movies.sort((a, b) => parseInt(b.Year) - parseInt(a.Year));
  } else if (sortValue === "oldest") {
    movies.sort((a, b) => parseInt(a.Year) - parseInt(b.Year));
  }

  return movies;
}

// ===== 3. Show the movies on the page =====
function renderMovies() {
  const movies = getSortedMovies();

  // .map turns each movie object into a string of HTML, then .join("") glues them together
  moviesGrid.innerHTML = movies.map((movie) => movieCardHTML(movie)).join("");
}

// Builds the HTML for one movie card
function movieCardHTML(movie) {
  // Some movies have no poster. OMDb sends "N/A" for those, so we show a placeholder instead.
  const poster =
    movie.Poster !== "N/A"
      ? `<img class="movie-card__img" src="${movie.Poster}" alt="${movie.Title} poster">`
      : `<div class="movie-card__poster-placeholder">Movie Poster<br>Not Available</div>`;

  return `
    <div class="movie-card">
      ${poster}
      <h2 class="movie-card__title">${movie.Title}</h2>
      <p class="movie-card__year">${movie.Year}</p>
    </div>
  `;
}

// ===== 4. Loading state, messages and the "Showing:" text =====

// Shows grey "skeleton" cards (styled in style.css) while we wait for the API
function showLoading() {
  const skeletonCard = `
    <div class="movie-card">
      <div class="movie-card--skeleton movie-card__img--skeleton"></div>
      <div class="movie-card__title--skeleton"></div>
      <div class="movie-card__year--skeleton"></div>
    </div>
  `;
  // new Array(10).fill(...) makes 10 copies of the skeleton card
  moviesGrid.innerHTML = new Array(10).fill(skeletonCard).join("");
}

// Shows a message (like "Movie not found!") in place of the results
function showMessage(text) {
  moviesGrid.innerHTML = `<p class="movies-grid__message">${text}</p>`;
}

// Updates the "Showing: ..." text above the results
function showSearchTerm(query) {
  resultsInfo.innerHTML = "<span>Showing: </span>";
  // .append adds the search word as plain text (safer than putting user input into innerHTML)
  resultsInfo.append(query);
}

// ===== 5. Event listeners =====

// When the form is submitted (Enter key or the search button)
searchForm.addEventListener("submit", (event) => {
  event.preventDefault(); // stops the page from reloading
  const query = searchInput.value.trim();
  if (query) {
    searchMovies(query);
  }
});

// When the sort dropdown changes, re-draw the same movies in the new order
sortSelect.addEventListener("change", () => {
  if (currentMovies.length > 0) {
    renderMovies();
  }
});

// Load some movies when the page first opens, so it isn't empty
searchMovies("Marvel");

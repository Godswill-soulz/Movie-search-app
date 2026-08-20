const API_KEY = "ae7a81ef";
const API_URL = "https://www.omdbapi.com/";


// ======================================================
// HTML ELEMENTS
// ======================================================

// Search
const searchForm =
    document.getElementById("searchForm");

const searchInput =
    document.getElementById("searchInput");

const movieGrid =
    document.getElementById("movieGrid");

const loading =
    document.getElementById("loading");

const emptyState =
    document.getElementById("emptyState");

const errorMessage =
    document.getElementById("errorMessage");

const resultsTitle =
    document.getElementById("resultsTitle");

const clearSearchBtn =
    document.getElementById("clearSearchBtn");


// Favorites button
const favoritesBtn =
    document.getElementById("favoritesBtn");

const favoritesCount =
    document.getElementById("favoritesCount");

const footerFavoritesBtn =
    document.getElementById("footerFavoritesBtn");


// Favorites page
const favoritesPage =
    document.getElementById("favoritesPage");

const favoritesPageGrid =
    document.getElementById("favoritesPageGrid");

const favoritesPageEmpty =
    document.getElementById("favoritesPageEmpty");

const backToMoviesBtn =
    document.getElementById("backToMoviesBtn");


// Old favorites panel elements
const favoritesPanel =
    document.getElementById("favoritesPanel");

const favoritesGrid =
    document.getElementById("favoritesGrid");

const noFavorites =
    document.getElementById("noFavorites");

const closeFavoritesBtn =
    document.getElementById("closeFavoritesBtn");

const panelOverlay =
    document.getElementById("panelOverlay");


// Movie modal
const movieModal =
    document.getElementById("movieModal");

const modalContent =
    document.getElementById("modalContent");

const closeModalBtn =
    document.getElementById("closeModalBtn");

const modalOverlay =
    document.getElementById("modalOverlay");


// ======================================================
// APPLICATION STATE
// ======================================================

let currentMovies = [];

let favorites =
    JSON.parse(
        localStorage.getItem("movieFavorites")
    ) || [];


// ======================================================
// FAVORITES COUNT
// ======================================================

function updateFavoritesCount() {

    if (favoritesCount) {

        favoritesCount.textContent =
            favorites.length;

    }

}


// ======================================================
// SAVE FAVORITES
// ======================================================

function saveFavorites() {

    localStorage.setItem(
        "movieFavorites",
        JSON.stringify(favorites)
    );

    updateFavoritesCount();

}


// ======================================================
// LOADING
// ======================================================

function showLoading() {

    if (loading) {

        loading.classList.remove("hidden");

    }

    if (movieGrid) {

        movieGrid.innerHTML = "";

    }

    if (emptyState) {

        emptyState.classList.add("hidden");

    }

    if (errorMessage) {

        errorMessage.textContent = "";

    }

}


function hideLoading() {

    if (loading) {

        loading.classList.add("hidden");

    }

}


// ======================================================
// SEARCH MOVIES
// ======================================================

async function searchMovies(query) {

    showLoading();

    try {

        const response = await fetch(
            `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}`
        );


        if (!response.ok) {

            throw new Error(
                `HTTP Error: ${response.status}`
            );

        }


        const data =
            await response.json();


        console.log(
            "API Response:",
            data
        );


        // ------------------------------------------
        // API ERROR / MOVIE NOT FOUND
        // ------------------------------------------

        if (data.Response === "False") {

            movieGrid.innerHTML = "";

            emptyState.classList.remove(
                "hidden"
            );

            emptyState.innerHTML = `

                <div class="empty-icon">
                    😕
                </div>

                <h3>
                    Movie not found
                </h3>

                <p>
                    We couldn't find any movie
                    matching
                    "<strong>${query}</strong>".
                </p>

            `;

            resultsTitle.textContent =
                "No results";

            clearSearchBtn.classList.remove(
                "hidden"
            );

            return;

        }


        // ------------------------------------------
        // MOVIES FOUND
        // ------------------------------------------

        if (
            !data.Search ||
            !Array.isArray(data.Search)
        ) {

            throw new Error(
                "No movie results were returned."
            );

        }


        currentMovies =
            data.Search;


        console.log(
            "Movies found:",
            currentMovies
        );


        resultsTitle.textContent =
            `Search results for "${query}"`;


        clearSearchBtn.classList.remove(
            "hidden"
        );


        emptyState.classList.add(
            "hidden"
        );


        // Display movies
        displayMovies(
            currentMovies
        );


    } catch (error) {

        console.error(
            "Search error:",
            error
        );


        movieGrid.innerHTML = "";


        errorMessage.textContent =
            "Unable to load movies. Please try again.";


    } finally {

        hideLoading();

    }

}


// ======================================================
// DISPLAY MOVIES
// ======================================================

function displayMovies(movies) {

    movieGrid.innerHTML = "";


    if (
        !movies ||
        movies.length === 0
    ) {

        emptyState.classList.remove(
            "hidden"
        );

        return;

    }


    movies.forEach(
        function (movie) {

            const movieCard =
                createMovieCard(movie);


            movieGrid.appendChild(
                movieCard
            );

        }
    );

}


// ======================================================
// CHECK IF MOVIE IS FAVORITE
// ======================================================

function isFavorite(imdbID) {

    return favorites.some(
        function (movie) {

            return movie.imdbID === imdbID;

        }
    );

}


// ======================================================
// CREATE MOVIE CARD
// ======================================================

function createMovieCard(movie) {

    const card =
        document.createElement("article");


    card.className =
        "movie-card";


    // ------------------------------------------
    // POSTER
    // ------------------------------------------

    const poster =
        movie.Poster &&
        movie.Poster !== "N/A"
            ? movie.Poster
            : "";


    // ------------------------------------------
    // MOVIE CARD HTML
    // ------------------------------------------

    card.innerHTML = `

        <div class="poster-wrap">

            ${
                poster

                    ? `

                        <img
                            src="${poster}"
                            alt="${movie.Title} poster"
                            class="poster"
                            loading="lazy"
                        >

                    `

                    : `

                        <div class="poster-fallback">
                            🎬
                        </div>

                    `
            }


            <div class="rating">

                ⭐ ${movie.imdbRating || "N/A"}

            </div>

        </div>


        <div class="card-body">

            <h3 class="card-title">

                ${movie.Title}

            </h3>


            <p class="card-meta">

                ${movie.Year}
                •
                ${movie.Type || "Movie"}

            </p>


            <div class="card-actions">


                <button
                    class="details-btn"
                    data-id="${movie.imdbID}"
                >

                    View Details

                </button>


                <button
                    class="favorite-btn ${
                        isFavorite(movie.imdbID)
                            ? "active"
                            : ""
                    }"
                    data-id="${movie.imdbID}"
                    aria-label="Add to favorites"
                >

                    ❤️

                </button>


            </div>

        </div>

    `;


    return card;

}


// ======================================================
// GET FULL MOVIE DETAILS
// ======================================================

async function getMovieDetails(imdbID) {

    try {

        const response =
            await fetch(
                `${API_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`
            );


        if (!response.ok) {

            throw new Error(
                `HTTP Error: ${response.status}`
            );

        }


        const data =
            await response.json();


        return data;


    } catch (error) {

        console.error(
            "Error fetching movie details:",
            error
        );


        return null;

    }

}


// ======================================================
// OPEN MOVIE MODAL
// ======================================================

async function openMovieModal(imdbID) {

    movieModal.classList.remove(
        "hidden"
    );


    modalContent.innerHTML = `

        <div class="loading">

            <div class="spinner"></div>

            <p>
                Loading movie details...
            </p>

        </div>

    `;


    try {

        const movie =
            await getMovieDetails(
                imdbID
            );


        if (
            !movie ||
            movie.Response === "False"
        ) {

            modalContent.innerHTML = `

                <div class="empty-state">

                    <div class="empty-icon">
                        😕
                    </div>

                    <h3>
                        Movie details unavailable
                    </h3>

                    <p>
                        We couldn't load the
                        details for this movie.
                    </p>

                </div>

            `;

            return;

        }


        modalContent.innerHTML = `

            <div class="modal-content">


                <div>

                    ${
                        movie.Poster !== "N/A"

                            ? `

                                <img
                                    src="${movie.Poster}"
                                    alt="${movie.Title} poster"
                                    class="modal-poster"
                                >

                            `

                            : `

                                <div class="poster-fallback">
                                    🎬
                                </div>

                            `
                    }

                </div>


                <div class="modal-info">


                    <h2>

                        ${movie.Title}

                    </h2>


                    <div class="modal-tags">


                        <span class="tag">

                            ⭐
                            ${movie.imdbRating || "N/A"}

                        </span>


                        <span class="tag">

                            ${movie.Year}

                        </span>


                        <span class="tag">

                            ${movie.Runtime || "N/A"}

                        </span>


                        <span class="tag">

                            ${movie.Rated || "N/A"}

                        </span>


                    </div>


                    <div class="modal-meta">


                        <p>

                            <strong>
                                Genre:
                            </strong>

                            ${movie.Genre || "N/A"}

                        </p>


                        <p>

                            <strong>
                                Director:
                            </strong>

                            ${movie.Director || "N/A"}

                        </p>


                        <p>

                            <strong>
                                Actors:
                            </strong>

                            ${movie.Actors || "N/A"}

                        </p>


                        <p>

                            <strong>
                                Released:
                            </strong>

                            ${movie.Released || "N/A"}

                        </p>


                        <p>

                            <strong>
                                Language:
                            </strong>

                            ${movie.Language || "N/A"}

                        </p>


                    </div>


                    <p class="modal-plot">

                        ${movie.Plot || "No plot available."}

                    </p>


                </div>


            </div>

        `;


    } catch (error) {

        console.error(
            "Error loading movie details:",
            error
        );


        modalContent.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    ⚠️
                </div>

                <h3>
                    Something went wrong
                </h3>

                <p>
                    We couldn't load the
                    movie details.
                </p>

            </div>

        `;

    }

}


// ======================================================
// CLOSE MOVIE MODAL
// ======================================================

function closeMovieModal() {

    movieModal.classList.add(
        "hidden"
    );


    modalContent.innerHTML = "";

}


// Close X button
if (closeModalBtn) {

    closeModalBtn.addEventListener(
        "click",
        closeMovieModal
    );

}


// Close overlay
if (modalOverlay) {

    modalOverlay.addEventListener(
        "click",
        closeMovieModal
    );

}


// Close with Escape key
document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Escape"
        ) {

            closeMovieModal();

        }

    }
);


// ======================================================
// TOGGLE FAVORITE
// ======================================================

function toggleFavorite(imdbID) {

    // Find movie in current search results
    let movie =
        currentMovies.find(
            function (movie) {

                return movie.imdbID === imdbID;

            }
        );


    // If not found, look in favorites
    if (!movie) {

        movie =
            favorites.find(
                function (favorite) {

                    return favorite.imdbID === imdbID;

                }
            );

    }


    if (!movie) {

        return;

    }


    const existingIndex =
        favorites.findIndex(
            function (favorite) {

                return favorite.imdbID === imdbID;

            }
        );


    // Remove favorite
    if (existingIndex !== -1) {

        favorites.splice(
            existingIndex,
            1
        );

    }

    // Add favorite
    else {

        favorites.push(
            movie
        );

    }


    saveFavorites();


    // Refresh search results
    if (
        currentMovies.length > 0
    ) {

        displayMovies(
            currentMovies
        );

    }


    // Refresh favorites page
    displayFavoriteMovies();

}


// ======================================================
// MOVIE GRID CLICK EVENTS
// ======================================================

movieGrid.addEventListener(
    "click",
    async function (event) {

        const detailsButton =
            event.target.closest(
                ".details-btn"
            );


        const favoriteButton =
            event.target.closest(
                ".favorite-btn"
            );


        // ------------------------------------------
        // VIEW DETAILS
        // ------------------------------------------

        if (detailsButton) {

            const imdbID =
                detailsButton.dataset.id;


            await openMovieModal(
                imdbID
            );

        }


        // ------------------------------------------
        // FAVORITE
        // ------------------------------------------

        if (favoriteButton) {

            const imdbID =
                favoriteButton.dataset.id;


            toggleFavorite(
                imdbID
            );

        }

    }
);


// ======================================================
// FAVORITES PAGE GRID CLICK EVENTS
// ======================================================

if (favoritesPageGrid) {

    favoritesPageGrid.addEventListener(
        "click",
        async function (event) {

            const detailsButton =
                event.target.closest(
                    ".details-btn"
                );


            const favoriteButton =
                event.target.closest(
                    ".favorite-btn"
                );


            // View details
            if (detailsButton) {

                const imdbID =
                    detailsButton.dataset.id;


                await openMovieModal(
                    imdbID
                );

            }


            // Remove favorite
            if (favoriteButton) {

                const imdbID =
                    favoriteButton.dataset.id;


                toggleFavorite(
                    imdbID
                );

            }

        }
    );

}


// ======================================================
// SEARCH FORM
// ======================================================

searchForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const query =
            searchInput.value.trim();


        if (!query) {

            errorMessage.textContent =
                "Please enter a movie title.";

            return;

        }


        await searchMovies(
            query
        );

    }
);


// ======================================================
// CLEAR SEARCH
// ======================================================

if (clearSearchBtn) {

    clearSearchBtn.addEventListener(
        "click",
        function () {

            searchInput.value = "";

            movieGrid.innerHTML = "";

            resultsTitle.textContent =
                "Search Results";

            clearSearchBtn.classList.add(
                "hidden"
            );

            emptyState.classList.add(
                "hidden"
            );

            errorMessage.textContent = "";

            searchInput.focus();

        }
    );

}


// ======================================================
// SHOW FAVORITES PAGE
// ======================================================

function showFavoritesPage() {

    const hero =
        document.querySelector(
            ".hero"
        );


    const moviesSection =
        document.querySelector(
            ".movies-section"
        );


    // Hide hero
    if (hero) {

        hero.classList.add(
            "hidden"
        );

    }


    // Hide movies
    if (moviesSection) {

        moviesSection.classList.add(
            "hidden"
        );

    }


    // Show favorites
    if (favoritesPage) {

        favoritesPage.classList.remove(
            "hidden"
        );

    }


    displayFavoriteMovies();

}


// ======================================================
// DISPLAY FAVORITE MOVIES
// ======================================================

function displayFavoriteMovies() {

    if (!favoritesPageGrid) {

        return;

    }


    favoritesPageGrid.innerHTML = "";


    // No favorites
    if (
        favorites.length === 0
    ) {

        if (favoritesPageEmpty) {

            favoritesPageEmpty.classList.remove(
                "hidden"
            );

        }

        return;

    }


    // Favorites exist
    if (favoritesPageEmpty) {

        favoritesPageEmpty.classList.add(
            "hidden"
        );

    }


    favorites.forEach(
        function (movie) {

            const movieCard =
                createMovieCard(
                    movie
                );


            favoritesPageGrid.appendChild(
                movieCard
            );

        }
    );

}


// ======================================================
// SHOW MOVIES PAGE
// ======================================================

function showMoviesPage() {

    const hero =
        document.querySelector(
            ".hero"
        );


    const moviesSection =
        document.querySelector(
            ".movies-section"
        );


    // Show hero
    if (hero) {

        hero.classList.remove(
            "hidden"
        );

    }


    // Show movies
    if (moviesSection) {

        moviesSection.classList.remove(
            "hidden"
        );

    }


    // Hide favorites
    if (favoritesPage) {

        favoritesPage.classList.add(
            "hidden"
        );

    }

}


// ======================================================
// FAVORITES NAVIGATION
// ======================================================

if (favoritesBtn) {

    favoritesBtn.addEventListener(
        "click",
        showFavoritesPage
    );

}


if (footerFavoritesBtn) {

    footerFavoritesBtn.addEventListener(
        "click",
        showFavoritesPage
    );

}


if (backToMoviesBtn) {

    backToMoviesBtn.addEventListener(
        "click",
        showMoviesPage
    );

}


// ======================================================
// OLD FAVORITES PANEL
// ======================================================

// These are kept safe in case they still exist
// in your HTML.

if (closeFavoritesBtn) {

    closeFavoritesBtn.addEventListener(
        "click",
        function () {

            if (favoritesPanel) {

                favoritesPanel.classList.add(
                    "hidden"
                );

            }

        }
    );

}


if (panelOverlay) {

    panelOverlay.addEventListener(
        "click",
        function () {

            if (favoritesPanel) {

                favoritesPanel.classList.add(
                    "hidden"
                );

            }

        }
    );

}


// ======================================================
// INITIALIZE APPLICATION
// ======================================================

updateFavoritesCount();
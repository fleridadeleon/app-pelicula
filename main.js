// Configuración de la API
const API_KEY = '4508902e6835db543cec753dc471f824';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

let currentPage = 1;
let currentQuery = '';

const movieGrid = document.getElementById('movie-grid');
const searchInput = document.getElementById('search');
const resultsBox = document.getElementById('autocomplete-results');
const currentPageSpan = document.getElementById('current-page');

// Función para obtener películas
async function fetchMovies(page = 1, query = '') {
    let url = '';
    if (query) {
        url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}&language=es-ES&page=${page}`;
    } else {
        url = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=es-ES&page=${page}`;
    }

    try {
        const res = await fetch(url);
        const data = await res.json();
        
        if (data.results) {
            renderMovies(data.results.slice(0, 12)); // Mostramos 12 como pide el mandato
        }
    } catch (error) {
        console.error("Error al conectar con TMDB:", error);
        movieGrid.innerHTML = `<p class="text-danger">Error al cargar las películas. Revisa tu conexión.</p>`;
    }
}

// Función para pintar las películas en el HTML
function renderMovies(movies) {
    movieGrid.innerHTML = '';
    movies.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.classList.add('col');
        movieCard.innerHTML = `
            <div class="card h-100 shadow-sm">
                <img src="${movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/500x750?text=No+Poster'}" class="card-img-top" alt="${movie.title}">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${movie.title}</h5>
                    <div class="mt-auto">
                        <p class="text-warning mb-1">⭐ ${movie.vote_average.toFixed(1)}</p>
                        <p class="card-text small text-secondary" style="display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
                            ${movie.overview || "Sinopsis no disponible."}
                        </p>
                    </div>
                </div>
            </div>
        `;
        movieGrid.appendChild(movieCard);
    });
}

// Buscador con autocompletado dinámico
searchInput.addEventListener('input', async (e) => {
    const query = e.target.value.trim();
    if (query.length > 2) {
        const res = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}&language=es-ES`);
        const data = await res.json();
        const limitedResults = data.results.slice(0, 5);
        
        resultsBox.innerHTML = limitedResults.map(m => `
            <button class="list-group-item list-group-item-action">${m.title}</button>
        `).join('');

        resultsBox.querySelectorAll('button').forEach((btn) => {
            btn.onclick = () => {
                searchInput.value = btn.innerText;
                currentQuery = btn.innerText;
                currentPage = 1;
                updateView();
                resultsBox.innerHTML = '';
            };
        });
    } else {
        resultsBox.innerHTML = '';
        if (query === '' && currentQuery !== '') {
            currentQuery = '';
            currentPage = 1;
            updateView();
        }
    }
});

// Botones de Paginación
document.getElementById('next').onclick = () => {
    currentPage++;
    updateView();
};

document.getElementById('prev').onclick = () => {
    if (currentPage > 1) {
        currentPage--;
        updateView();
    }
};

function updateView() {
    currentPageSpan.innerText = currentPage;
    fetchMovies(currentPage, currentQuery);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Carga inicial al abrir la página
fetchMovies();
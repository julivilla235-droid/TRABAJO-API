// =====================================================
// 1. DECLARAR VARIABLES GLOBALES
// =====================================================
let users = [];
let filteredUsers = [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let currentPage = 1;
let pageSize = 3;
let showingFavorites = false;
let currentSearch = '';
let currentSort = '';

// Elementos del DOM
const resultado = document.querySelector("#resultado");
const loader = document.querySelector("#loader");
const searchInput = document.querySelector("#search");
const sortSelect = document.querySelector("#sortSelect");
const pageSizeSelect = document.querySelector("#pageSizeSelect");
const btnRefrescar = document.querySelector("#btnRefrescar");
const btnShowFavorites = document.querySelector("#btnShowFavorites");
const btnShowAll = document.querySelector("#btnShowAll");
const btnPrev = document.querySelector("#btnPrev");
const btnNext = document.querySelector("#btnNext");
const pageInfo = document.querySelector("#pageInfo");
const pageInput = document.querySelector("#pageInput");
const btnGoPage = document.querySelector("#btnGoPage");

// =====================================================
// 2. CARGAR DATOS DESDE LA API
// =====================================================
async function fetchUsers() {
    try {
        loader.style.display = 'block';
        resultado.innerHTML = '';
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        if (!response.ok) throw new Error('Error en la respuesta de la API');
        users = await response.json();
        filteredUsers = [...users];
        renderUsers();
    } catch (error) {
        resultado.innerHTML = `<p class="error">❌ Error al cargar los datos: ${error.message}</p>`;
    } finally {
        loader.style.display = 'none';
    }
}

// =====================================================
// 3. FILTRAR + BUSCAR + ORDENAR
// =====================================================
function applyFilters() {
    let data = [...users];

    // Filtro favoritos
    if (showingFavorites) {
        data = data.filter(u => favorites.includes(u.id));
    }

    // Búsqueda
    if (currentSearch.trim() !== "") {
        data = data.filter(user =>
            user.name.toLowerCase().includes(currentSearch.toLowerCase())
        );
    }

    // Ordenamiento
    switch (currentSort) {
        case "name_asc":
            data.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case "name_desc":
            data.sort((a, b) => b.name.localeCompare(a.name));
            break;
        case "email_asc":
            data.sort((a, b) => a.email.localeCompare(b.email));
            break;
        case "email_desc":
            data.sort((a, b) => b.email.localeCompare(a.email));
            break;
    }

    filteredUsers = data;
    currentPage = 1;
    renderUsers();
}

// =====================================================
// 4. RENDER DE TARJETAS + PAGINACIÓN
// =====================================================
function renderUsers() {
    resultado.innerHTML = "";

    if (filteredUsers.length === 0) {
        resultado.innerHTML = `<p class="muted">No hay usuarios para mostrar.</p>`;
        pageInfo.textContent = "";
        return;
    }

    const totalPages = Math.ceil(filteredUsers.length / pageSize);
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredUsers.slice(start, end);

    pageData.forEach(user => {
        const isFav = favorites.includes(user.id);
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
            <h3>${user.name}</h3>
            <p><strong>Email:</strong> ${user.email}</p>
            <p><strong>Ciudad:</strong> ${user.address.city}</p>
            <button class="btn-fav" data-id="${user.id}">
                ${isFav ? "⭐ Quitar favorito" : "☆ Agregar favorito"}
            </button>
        `;
        resultado.appendChild(card);
    });

    // Paginación
    pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
    btnPrev.disabled = currentPage === 1;
    btnNext.disabled = currentPage === totalPages;

    // Agregar eventos a los botones de favorito
    document.querySelectorAll('.btn-fav').forEach(btn => {
        btn.addEventListener('click', toggleFavorite);
    });
}

// =====================================================
// 5. TOGGLE FAVORITO
// =====================================================
function toggleFavorite(event) {
    const id = parseInt(event.target.dataset.id);
    const index = favorites.indexOf(id);
    if (index === -1) {
        favorites.push(id);
    } else {
        favorites.splice(index, 1);
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
    if (showingFavorites) {
        applyFilters();
    } else {
        renderUsers();
    }
}

// =====================================================
// 6. EVENT LISTENERS
// =====================================================
searchInput.addEventListener('input', () => {
    currentSearch = searchInput.value;
    applyFilters();
});

sortSelect.addEventListener('change', () => {
    currentSort = sortSelect.value;
    applyFilters();
});

pageSizeSelect.addEventListener('change', () => {
    pageSize = parseInt(pageSizeSelect.value);
    currentPage = 1;
    applyFilters();
});

btnRefrescar.addEventListener('click', () => {
    fetchUsers();
});

btnShowFavorites.addEventListener('click', () => {
    showingFavorites = true;
    btnShowFavorites.classList.add('button-active');
    btnShowAll.classList.remove('button-active');
    applyFilters();
});

btnShowAll.addEventListener('click', () => {
    showingFavorites = false;
    btnShowAll.classList.add('button-active');
    btnShowFavorites.classList.remove('button-active');
    applyFilters();
});

btnPrev.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        renderUsers();
    }
});

btnNext.addEventListener('click', () => {
    const totalPages = Math.ceil(filteredUsers.length / pageSize);
    if (currentPage < totalPages) {
        currentPage++;
        renderUsers();
    }
});

btnGoPage.addEventListener('click', () => {
    const totalPages = Math.ceil(filteredUsers.length / pageSize);
    let page = parseInt(pageInput.value);
    if (page < 1) page = 1;
    if (page > totalPages) page = totalPages;
    currentPage = page;
    renderUsers();
    pageInput.value = '';
});

// =====================================================
// 7. INICIALIZACIÓN
// =====================================================
fetchUsers();
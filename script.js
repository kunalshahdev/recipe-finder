const API = 'https://www.themealdb.com/api/json/v1/1';

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const results = document.getElementById('results');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const modalClose = document.getElementById('modalClose');
const favToggle = document.getElementById('favToggle');
const favSection = document.getElementById('favSection');
const favList = document.getElementById('favList');
const favCount = document.getElementById('favCount');

let favorites = JSON.parse(localStorage.getItem('favs')) || [];
let showingFavs = false;

function updateFavCount() {
  favCount.textContent = favorites.length;
}

function saveFavs() {
  localStorage.setItem('favs', JSON.stringify(favorites));
  updateFavCount();
}

function isFav(id) {
  return favorites.some(r => r.idMeal === id);
}

function toggleFav(recipe) {
  const idx = favorites.findIndex(r => r.idMeal === recipe.idMeal);
  if (idx > -1) {
    favorites.splice(idx, 1);
  } else {
    favorites.push(recipe);
  }
  saveFavs();
  if (showingFavs) renderFavs();
}

function searchRecipes(query) {
  results.innerHTML = '<p class="msg">Searching...</p>';
  fetch(`${API}/search.php?s=${encodeURIComponent(query)}`)
    .then(r => r.json())
    .then(data => {
      renderRecipes(data.meals || []);
    })
    .catch(() => {
      results.innerHTML = '<p class="msg">Something went wrong. Try again.</p>';
    });
}

function getRecipe(id) {
  fetch(`${API}/lookup.php?i=${id}`)
    .then(r => r.json())
    .then(data => {
      if (data.meals) showModal(data.meals[0]);
    })
    .catch(() => {});
}

function renderRecipes(meals, container = results) {
  container.innerHTML = '';
  if (!meals.length) {
    container.innerHTML = '<p class="msg">No recipes found.</p>';
    return;
  }
  meals.forEach(meal => {
    container.appendChild(createCard(meal));
  });
}

function createCard(meal) {
  const card = document.createElement('div');
  card.className = 'recipe-card';

  const favd = isFav(meal.idMeal);
  const area = meal.strArea || '';
  const cat = meal.strCategory || '';

  card.innerHTML = `
    <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
    <div class="body">
      <h3>${meal.strMeal}</h3>
      <p>${[cat, area].filter(Boolean).join(' · ')}</p>
      <button class="${favd ? 'saved' : ''}">${favd ? 'Saved' : 'Save'}</button>
    </div>
  `;

  card.querySelector('img').addEventListener('click', () => getRecipe(meal.idMeal));

  card.querySelector('button').addEventListener('click', e => {
    e.stopPropagation();
    toggleFav(meal);
    const btn = e.target;
    const nowFav = isFav(meal.idMeal);
    btn.textContent = nowFav ? 'Saved' : 'Save';
    btn.className = nowFav ? 'saved' : '';
  });

  return card;
}

function renderFavs() {
  renderRecipes(favorites, favList);
}

function showModal(meal) {
  let ings = '';
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const meas = meal[`strMeasure${i}`];
    if (ing && ing.trim()) {
      ings += `<li>${meas ? meas + ' ' : ''}${ing}</li>`;
    }
  }

  modalBody.innerHTML = `
    <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
    <h2>${meal.strMeal}</h2>
    <p class="meta">${meal.strCategory || 'N/A'} · ${meal.strArea || 'N/A'}</p>
    <h3>Ingredients</h3>
    <ul>${ings}</ul>
    <h3>Instructions</h3>
    <p class="instructions">${meal.strInstructions}</p>
  `;

  modal.classList.remove('hidden');
}

function closeModal() {
  modal.classList.add('hidden');
}

modalClose.addEventListener('click', closeModal);

modal.addEventListener('click', e => {
  if (e.target === modal) closeModal();
});

favToggle.addEventListener('click', () => {
  showingFavs = !showingFavs;
  favSection.classList.toggle('hidden', !showingFavs);
  favToggle.textContent = showingFavs
    ? 'Close Favorites'
    : `Favorites (${favorites.length})`;
  if (showingFavs) renderFavs();
});

searchBtn.addEventListener('click', () => {
  const q = searchInput.value.trim();
  if (!q) return;
  if (showingFavs) {
    showingFavs = false;
    favSection.classList.add('hidden');
    favToggle.textContent = `Favorites (${favorites.length})`;
  }
  searchRecipes(q);
});

searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') searchBtn.click();
});

function init() {
  results.innerHTML = '<p class="msg">Loading...</p>';
  fetch(`${API}/search.php?s=chicken`)
    .then(r => r.json())
    .then(data => renderRecipes(data.meals || []))
    .catch(() => {
      results.innerHTML = '<p class="msg">Could not load recipes.</p>';
    });
  updateFavCount();
}

init();

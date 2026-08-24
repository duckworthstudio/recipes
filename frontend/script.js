// RecipeBox frontend configuration.
// The backend runs on port 3000 by default.
const API_URL = "http://localhost:3000/api/recipes";

const recipeGrid = document.getElementById("recipeGrid");
const searchInput = document.getElementById("searchInput");
const cuisineFilter = document.getElementById("cuisineFilter");
const timeFilter = document.getElementById("timeFilter");
const favoritesBtn = document.getElementById("favoritesBtn");
const recipeCount = document.getElementById("recipeCount");
const emptyMessage = document.getElementById("emptyMessage");
const statusMessage = document.getElementById("statusMessage");
const recipeModal = document.getElementById("recipeModal");
const addRecipeBtn = document.getElementById("addRecipeBtn");
const closeModal = document.getElementById("closeModal");
const recipeForm = document.getElementById("recipeForm");

let recipes = [];
let favoritesOnly = false;

async function loadRecipes() {
    setStatus("Loading recipes...");

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load recipes.");
        }

        recipes = await response.json();
        setStatus("");
        displayRecipes();
    } catch (error) {
        setStatus("Backend is not running. Start Node.js first.");
        recipeGrid.innerHTML = "";
        recipeCount.textContent = "0 recipes";
        emptyMessage.style.display = "block";
    }
}

function setStatus(message) {
    statusMessage.textContent = message;
}

function displayRecipes() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCuisine = cuisineFilter.value;
    const selectedTime = timeFilter.value;

    const filteredRecipes = recipes.filter(recipe => {
        const searchableIngredients = (recipe.ingredients || [])
            .map(item => item.toLowerCase())
            .join(" ");

        const matchesSearch =
            !searchText ||
            recipe.name.toLowerCase().includes(searchText) ||
            searchableIngredients.includes(searchText);

        const matchesCuisine =
            !selectedCuisine || recipe.cuisine === selectedCuisine;

        const matchesTime =
            !selectedTime || Number(recipe.prep_time) <= Number(selectedTime);

        const matchesFavorite =
            !favoritesOnly || Boolean(recipe.is_favorite);

        return matchesSearch && matchesCuisine && matchesTime && matchesFavorite;
    });

    recipeGrid.innerHTML = "";
    recipeCount.textContent =
        `${filteredRecipes.length} recipe${filteredRecipes.length !== 1 ? "s" : ""}`;

    emptyMessage.style.display =
        filteredRecipes.length ? "none" : "block";

    filteredRecipes.forEach(recipe => {
        const card = document.createElement("article");
        card.className = "recipe-card";

        const image = recipe.image_url ||
            "https://images.unsplash.com/photo-1498837167922-ddd27525d352";

        card.innerHTML = `
            <img class="recipe-image" src="${escapeHtml(image)}" alt="${escapeHtml(recipe.name)}">
            <div class="recipe-info">
                <h3>${escapeHtml(recipe.name)}</h3>

                <div class="recipe-meta">
                    <span>⏱️ ${recipe.prep_time} min</span>
                    <span>🥘 ${escapeHtml(recipe.cuisine)}</span>
                </div>

                <p class="ingredients">
                    ${(recipe.ingredients || []).map(escapeHtml).join(", ")}
                </p>

                <div class="card-bottom">
                    <span class="cuisine">${escapeHtml(recipe.cuisine)}</span>

                    <div class="card-actions">
                        <button class="favorite-btn"
                            onclick="toggleFavorite(${recipe.id})"
                            title="Toggle favorite">
                            ${recipe.is_favorite ? "❤️" : "🤍"}
                        </button>

                        <button class="delete-btn"
                            onclick="deleteRecipe(${recipe.id})"
                            title="Delete recipe">
                            🗑️
                        </button>
                    </div>
                </div>
            </div>
        `;

        recipeGrid.appendChild(card);
    });
}

async function toggleFavorite(id) {
    try {
        const response = await fetch(`${API_URL}/${id}/favorite`, {
            method: "PATCH"
        });

        if (!response.ok) throw new Error();

        await loadRecipes();
    } catch {
        setStatus("Could not update favorite.");
    }
}

async function deleteRecipe(id) {
    const confirmed = confirm("Delete this recipe?");

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error();

        await loadRecipes();
    } catch {
        setStatus("Could not delete recipe.");
    }
}

searchInput.addEventListener("input", displayRecipes);
cuisineFilter.addEventListener("change", displayRecipes);
timeFilter.addEventListener("change", displayRecipes);

favoritesBtn.addEventListener("click", () => {
    favoritesOnly = !favoritesOnly;
    favoritesBtn.textContent =
        favoritesOnly ? "❤️ Showing Favorites" : "❤️ Favorites Only";
    displayRecipes();
});

addRecipeBtn.addEventListener("click", () => {
    recipeModal.style.display = "flex";
});

closeModal.addEventListener("click", () => {
    recipeModal.style.display = "none";
});

recipeModal.addEventListener("click", event => {
    if (event.target === recipeModal) {
        recipeModal.style.display = "none";
    }
});

recipeForm.addEventListener("submit", async event => {
    event.preventDefault();

    const ingredients = document.getElementById("recipeIngredients")
        .value
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);

    const recipe = {
        name: document.getElementById("recipeName").value.trim(),
        cuisine: document.getElementById("recipeCuisine").value,
        prep_time: Number(document.getElementById("recipeTime").value),
        image_url: document.getElementById("recipeImage").value.trim() || null,
        ingredients
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(recipe)
        });

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.error || "Could not add recipe.");
        }

        recipeForm.reset();
        recipeModal.style.display = "none";
        await loadRecipes();
    } catch (error) {
        setStatus(error.message);
    }
});

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

loadRecipes();

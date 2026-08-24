const express = require("express");
const router = express.Router();

const controller = require("../controllers/recipeController");

// Get every recipe.
router.get("/", controller.getRecipes);

// Smart search endpoint.
router.get("/search", controller.searchRecipes);

// Add a recipe.
router.post("/", controller.createRecipe);

// Toggle favorite.
router.patch("/:id/favorite", controller.toggleFavorite);

// Delete recipe.
router.delete("/:id", controller.deleteRecipe);

module.exports = router;

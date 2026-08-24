const db = require("../db");

// Convert database ingredient rows into a simple array.
async function getIngredients(recipeId) {
    const [rows] = await db.execute(
        `SELECT ingredient_name
         FROM ingredients
         WHERE recipe_id = ?
         ORDER BY id`,
        [recipeId]
    );

    return rows.map(row => row.ingredient_name);
}

// GET /api/recipes
exports.getRecipes = async (req, res) => {
    try {
        const [recipes] = await db.execute(
            `SELECT id, name, cuisine, prep_time, image_url, is_favorite, created_at
             FROM recipes
             ORDER BY created_at DESC`
        );

        for (const recipe of recipes) {
            recipe.ingredients = await getIngredients(recipe.id);
        }

        res.json(recipes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to load recipes." });
    }
};

// GET /api/recipes/search
exports.searchRecipes = async (req, res) => {
    try {
        const search = String(req.query.q || "").trim();
        const cuisine = String(req.query.cuisine || "").trim();
        const maxTime = req.query.maxTime ? Number(req.query.maxTime) : null;

        let sql = `
            SELECT DISTINCT r.id, r.name, r.cuisine, r.prep_time,
                   r.image_url, r.is_favorite, r.created_at
            FROM recipes r
            LEFT JOIN ingredients i ON i.recipe_id = r.id
            WHERE 1 = 1
        `;

        const params = [];

        if (search) {
            sql += ` AND (r.name LIKE ? OR i.ingredient_name LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`);
        }

        if (cuisine) {
            sql += ` AND r.cuisine = ?`;
            params.push(cuisine);
        }

        if (maxTime !== null && !Number.isNaN(maxTime)) {
            sql += ` AND r.prep_time <= ?`;
            params.push(maxTime);
        }

        sql += ` ORDER BY r.created_at DESC`;

        const [recipes] = await db.execute(sql, params);

        for (const recipe of recipes) {
            recipe.ingredients = await getIngredients(recipe.id);
        }

        res.json(recipes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Search failed." });
    }
};

// POST /api/recipes
exports.createRecipe = async (req, res) => {
    const { name, cuisine, prep_time, image_url, ingredients } = req.body;

    if (!name || !cuisine || !prep_time || !Array.isArray(ingredients) || ingredients.length === 0) {
        return res.status(400).json({
            error: "Name, cuisine, prep_time and at least one ingredient are required."
        });
    }

    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [result] = await connection.execute(
            `INSERT INTO recipes (name, cuisine, prep_time, image_url)
             VALUES (?, ?, ?, ?)`,
            [name.trim(), cuisine.trim(), Number(prep_time), image_url || null]
        );

        const recipeId = result.insertId;

        for (const ingredient of ingredients) {
            if (String(ingredient).trim()) {
                await connection.execute(
                    `INSERT INTO ingredients (recipe_id, ingredient_name)
                     VALUES (?, ?)`,
                    [recipeId, String(ingredient).trim()]
                );
            }
        }

        await connection.commit();

        res.status(201).json({
            message: "Recipe created.",
            id: recipeId
        });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ error: "Failed to create recipe." });
    } finally {
        connection.release();
    }
};

// PATCH /api/recipes/:id/favorite
exports.toggleFavorite = async (req, res) => {
    try {
        const [result] = await db.execute(
            `UPDATE recipes
             SET is_favorite = NOT is_favorite
             WHERE id = ?`,
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Recipe not found." });
        }

        res.json({ message: "Favorite updated." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to update favorite." });
    }
};

// DELETE /api/recipes/:id
exports.deleteRecipe = async (req, res) => {
    try {
        const [result] = await db.execute(
            `DELETE FROM recipes WHERE id = ?`,
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Recipe not found." });
        }

        res.json({ message: "Recipe deleted." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to delete recipe." });
    }
};

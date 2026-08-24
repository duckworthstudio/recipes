// Load environment variables from .env.
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const recipeRoutes = require("./routes/recipes");

const app = express();
const PORT = process.env.PORT || 3000;

// Allow the frontend to communicate with this API.
app.use(cors());

// Allow JSON request bodies.
app.use(express.json());

// Simple health-check endpoint.
app.get("/", (req, res) => {
    res.json({
        message: "RecipeBox API is running."
    });
});

// Register recipe API routes.
app.use("/api/recipes", recipeRoutes);

// Handle unknown routes.
app.use((req, res) => {
    res.status(404).json({
        error: "Route not found."
    });
});

// Start the server.
app.listen(PORT, () => {
    console.log(`RecipeBox API running at http://localhost:${PORT}`);
});

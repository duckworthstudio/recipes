-- ============================================
-- RecipeBox MySQL Database
-- ============================================

-- Create the database.
CREATE DATABASE IF NOT EXISTS recipebox
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Select the database.
USE recipebox;

-- ============================================
-- RECIPES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS recipes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    cuisine VARCHAR(80) NOT NULL,

    prep_time INT UNSIGNED NOT NULL,

    image_url VARCHAR(500) NULL,

    is_favorite BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_recipe_name (name),

    INDEX idx_recipe_cuisine (cuisine),

    INDEX idx_recipe_prep_time (prep_time),

    INDEX idx_recipe_favorite (is_favorite)
);

-- ============================================
-- INGREDIENTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS ingredients (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    recipe_id INT UNSIGNED NOT NULL,

    ingredient_name VARCHAR(150) NOT NULL,

    CONSTRAINT fk_ingredients_recipe
        FOREIGN KEY (recipe_id)
        REFERENCES recipes(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    INDEX idx_ingredient_name (ingredient_name),

    INDEX idx_ingredient_recipe (recipe_id)
);

-- ============================================
-- SAMPLE RECIPES
-- ============================================

INSERT INTO recipes
(name, cuisine, prep_time, image_url)
VALUES
(
    'Creamy Garlic Pasta',
    'Italian',
    25,
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601'
),
(
    'Chicken Pilau',
    'Kenyan',
    50,
    'https://images.unsplash.com/photo-1512058564366-18510be2db19'
),
(
    'Chicken Tacos',
    'Mexican',
    20,
    'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85'
),
(
    'Pancakes',
    'American',
    15,
    'https://images.unsplash.com/photo-1528207776546-365bb710ee93'
),
(
    'Asian Fried Rice',
    'Asian',
    30,
    'https://images.unsplash.com/photo-1603133872878-684f208fb84b'
);

-- ============================================
-- SAMPLE INGREDIENTS
-- ============================================

INSERT INTO ingredients (recipe_id, ingredient_name)
VALUES
(1, 'pasta'),
(1, 'garlic'),
(1, 'cream'),
(1, 'parmesan'),

(2, 'chicken'),
(2, 'rice'),
(2, 'onions'),
(2, 'pilau spices'),

(3, 'chicken'),
(3, 'tortillas'),
(3, 'tomatoes'),
(3, 'avocado'),

(4, 'flour'),
(4, 'milk'),
(4, 'eggs'),
(4, 'sugar'),

(5, 'rice'),
(5, 'eggs'),
(5, 'soy sauce'),
(5, 'vegetables');

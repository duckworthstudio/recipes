# RecipeBox

RecipeBox is a full-stack recipe organizer built with:

- HTML
- CSS
- Vanilla JavaScript
- Node.js
- Express
- MySQL

## Features

- Search by recipe name
- Search by ingredient
- Filter by cuisine
- Filter by preparation time
- Favorite recipes
- Add recipes
- Delete recipes
- MySQL database
- REST API

## 1. Requirements

Install these first:

1. Node.js
2. MySQL
3. A code editor such as VS Code

Check Node.js:

```bash
node --version
```

Check npm:

```bash
npm --version
```

## 2. Create the MySQL database

Open MySQL Workbench or MySQL command line.

Run the complete file:

```text
database/schema.sql
```

It creates:

```text
recipebox
├── recipes
└── ingredients
```

The relationship is:

```text
recipes
   |
   | 1
   |
   |------< many
             |
        ingredients
```

One recipe can have many ingredients.

## 3. Configure Node.js

Open:

```text
backend
```

Install dependencies:

```bash
npm install
```

Copy:

```text
.env.example
```

to:

```text
.env
```

Then edit `.env`.

Example:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=recipebox
```

Do not put your real database password into GitHub.

## 4. Start the backend

Inside the backend folder:

```bash
npm start
```

You should see:

```text
RecipeBox API running at http://localhost:3000
```

Test it in your browser:

```text
http://localhost:3000
```

You should get:

```json
{
  "message": "RecipeBox API is running."
}
```

## 5. Open the frontend

Open:

```text
frontend/index.html
```

in your browser.

The frontend calls:

```text
http://localhost:3000/api/recipes
```

## API endpoints

### Get recipes

```http
GET /api/recipes
```

### Smart search

```http
GET /api/recipes/search?q=chicken
```

Search by cuisine:

```http
GET /api/recipes/search?cuisine=Kenyan
```

Search by maximum preparation time:

```http
GET /api/recipes/search?maxTime=30
```

Combine filters:

```http
GET /api/recipes/search?q=chicken&cuisine=Kenyan&maxTime=60
```

### Add recipe

```http
POST /api/recipes
Content-Type: application/json
```

Example body:

```json
{
  "name": "Beef Stew",
  "cuisine": "Kenyan",
  "prep_time": 60,
  "image_url": "https://example.com/beef.jpg",
  "ingredients": [
    "beef",
    "tomatoes",
    "onions",
    "potatoes"
  ]
}
```

### Toggle favorite

```http
PATCH /api/recipes/1/favorite
```

### Delete recipe

```http
DELETE /api/recipes/1
```

## How the project works

The browser displays the UI.

JavaScript sends requests to the Node.js API.

Node.js receives the request and talks to MySQL.

MySQL stores the recipes.

The response travels back:

```text
Browser
   ↓
JavaScript fetch()
   ↓
Express / Node.js
   ↓
MySQL
   ↓
Express / Node.js
   ↓
JavaScript
   ↓
Recipe cards
```

## Important

The current frontend has the smart search/filtering UI locally, while the backend also provides a `/search` API for server-side searching.

For a larger application, use the backend search endpoint instead of downloading every recipe to the browser.

## Suggested next upgrades

- Recipe details page
- Edit recipe
- User registration/login
- User-specific recipes
- Categories
- Difficulty level
- Cooking time
- Recipe instructions
- Ingredient quantities
- Image upload
- Pagination
- Admin dashboard
- Authentication with JWT

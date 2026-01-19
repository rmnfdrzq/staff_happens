# Stuff Happens

A personal full-stack web application built with React and Node.js.

## About the project
This project was developed as a personal practice project to demonstrate full-stack fundamentals, including frontend architecture, REST API design, authentication flows, and basic database modeling.

The main goal was to build a complete, working application with clear separation between frontend and backend, focusing on readability, maintainability, and end-to-end feature implementation.

## What I focused on
- Component-based frontend architecture in React
- REST API integration between frontend and backend
- Authentication and protected routes
- Basic state and error handling
- Clear project structure and code readability

---

## Technical details

The sections below describe the technical implementation of the project, including API endpoints, database schema, and application structure.

## React Client Application Routes

- Route `/`: home page
- Route `/instructions`: page with game rules
- Route `/game`: page with start game menu
- Route `/game/demo`: page with demo game for any user
- Route `/game/:id`: page with a full game (only for authenticated users)
- Route `/profile`: profile page with games history (only for authenticated users)

## API Server

### User API

- **POST `/api/auth/signup`**

  - **Request Body Content:**
    ```json
    {
      "username": "string",
      "password": "string"
    }
    ```
  - **Response Body Content (Success - HTTP 201 Created):**
    ```json
    {
      "message": "Registration successful",
      "user": {
        "id": "number",
        "username": "string"
      }
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

- **POST `/api/auth/login`**

  - **Request Body Content:**
    ```json
    {
      "username": "string",
      "password": "string"
    }
    ```
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    {
      "message": "Login successful",
      "user": {
        "id": "number",
        "username": "string"
      }
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

- **POST `/api/auth/logout`**

  - **Request Body Content:** None
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    {
      "message": "Logout successful"
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

- **GET `/api/auth/check`**

  - **Request Parameters:** None
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    {
      "isAuthenticated": "boolean",
      "user": {
        // Present if isAuthenticated is true
        "id": "number",
        "username": "string"
      }
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

  - **GET `/api/user/:userId/history`**
  - **Request Parameters:** `userId`: `number` (path parameter)
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    [
      {
        "id": "number",
        "user_id": "number",
        "start_date": "string",
        "end_date": "string",
        "status": "string",
        "cards_collected": "number",
        "cards_lost": "number"
      }
    ]
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

---

### Card API

- **POST `/api/cards/random`**
  - **Request Body Content:**
    ```json
    {
      "count": "number",
      "gameId": "number" // Optional
    }
    ```
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    [
      {
        "id": "number",
        "name": "string",
        "image": "string",
        "bad_luck_index": "number"
      }
    ]
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

---

### Game API

- **POST `/api/games/start`**

  - **Request Body Content:** None
  - **Response Body Content (Success - HTTP 201 Created):**
    ```json
    {
      "message": "Game started successfully with initial cards",
      "game": {
        "id": "number",
        "user_id": "number",
        "start_date": "string",
        "end_date": "null | string",
        "status": "string",
        "cards_collected": "number",
        "cards_lost": "number"
      },
      "initialCards": [
        {
          "id": "number",
          "name": "string",
          "image": "string",
          "bad_luck_index": "number",
          "status": "string",
          "round_number": "number"
        }
      ]
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

- **GET `/api/games/active`**

  - **Request Parameters:** None
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    {
      "info": {
        // null if no active game
        "id": "number",
        "user_id": "number",
        "start_date": "string",
        "end_date": "null | string",
        "status": "string",
        "cards_collected": "number",
        "cards_lost": "number"
      },
      "cards": [
        // Empty array if no active game
        {
          "game_id": "number",
          "card_id": "number",
          "status": "string",
          "round_number": "number",
          "id": "number",
          "name": "string",
          "image": "string",
          "bad_luck_index": "number"
        }
      ]
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

- **GET `/api/games/details/:id`**

  - **Request Parameters:** `id`: `number` (path parameter)
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    {
      "info": {
        "id": "number",
        "user_id": "number",
        "start_date": "string",
        "end_date": "null | string",
        "status": "string",
        "cards_collected": "number",
        "cards_lost": "number"
      },
      "cards": [
        {
          "game_id": "number",
          "card_id": "number",
          "status": "string",
          "round_number": "number",
          "id": "number",
          "name": "string",
          "image": "string",
          "bad_luck_index": "number"
        }
      ]
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

- **POST `/api/games/play`**

  - **Request Body Content:**
    ```json
    {
      "gameId": "number",
      "newCardId": "number | null", // Null if proposedPosition is -2
      "proposedPosition": "number" // -2 (draw card), -1 (lose card), or 0+ (placement index)
    }
    ```
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    {
      "message": "string",
      "game": {
        "id": "number",
        "user_id": "number",
        "start_date": "string",
        "end_date": "null | string",
        "status": "string",
        "cards_collected": "number",
        "cards_lost": "number"
      },
      "newCard": {
        // Present if proposedPosition is -2
        "id": "number",
        "name": "string",
        "image": "string",
        "bad_luck_index": "number"
      },
      "isInitialDraw": "boolean", // Present if proposedPosition is -2
      "playedCard": {
        // Present if proposedPosition is -1 or 0+
        "id": "number",
        "name": "string",
        "image": "string",
        "bad_luck_index": "number",
        "status": "string",
        "round_number": "number"
      }
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

- **POST `/api/games/end`**

  - **Request Body Content:** None
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    {
      "message": "Game ended successfully.",
      "gameId": "number"
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

- **DELETE `/api/games/delete/:id`**
  - **Request Parameters:** `id`: `number` (path parameter)
  - **Response Body Content (Success - HTTP 200 OK):**
    ```json
    {
      "message": "Game successfully deleted."
    }
    ```
  - **Response Body Content (Error):** Returns a JSON object with an `error` or `message` string indicating the issue.

---

## Database Tables

- Table `game_cards` - This table serves as a junction table, linking specific `games` with the `cards` played within them. It stores `game_id` (foreign key to `games.id`), `card_id` (foreign key to `cards.id`), the `status` of the card in that game (e.g., 'initial', 'won', 'lost'), and the `round_number` in which the card was played or involved.

- Table `games` - This table holds records for each game session. It includes the `id` of the game, `user_id` (foreign key to `users.id` to identify the player), `start_date` and `end_date` (tracking the game's duration; `end_date` can be NULL for active games), the current `status` of the game (e.g., 'in_progress', 'won', 'lost'), `cards_collected` (count of cards successfully placed), and `cards_lost` (count of cards incorrectly placed or discarded).

- Table `cards` - This table stores information about all available game cards. Each record includes a unique `id`, the `name` of the card, the `image` filename associated with it, and a unique `bad_luck_index` (a real number crucial for the game's placement logic).

- Table `users` - This table manages user accounts. It contains the unique `id` for each user, their `username`, and their `hashed_password` for secure authentication.

## Main React Components

### Pages

- `HomePage` (in `pages/HomePage.jsx`): welcome page with basic info
- `InstructionsPage` (in `pages/InstructionsPage.jsx`): page with game rules
- `PlayGamePage` (in `pages/PlayGamePage.jsx`): page rendering game state and controllig all game mechanichs
- `StartGamePage` (in `pages/StartGamePage.jsx`): page rendering start menu with game options and requesting current active game for a user if it exists
- `ProfilePage` (in `pages/ProfilePage.jsx`): page with games history

### Components

- `AuthModal` (in `components/modals/AuthModal.jsx`): modal window for logging in and singin up a user
- `MessageModal` (in `components/modals/MessageModal.jsx`): modal window for displaying any errors or game notifications on any page
- `Card` (in `components/UI/Card.jsx`): component displaying all card info
- `Header` (in `components/UI/Header.jsx`): component for navigation with all the route links
- `ProtectedRoute` (in `components/ProtectedRoute.jsx`): component checking if a user is capable of opening some route
- `AuthContext` (in `contexts/AuthContext.jsx`): component for handling login state on any page

  (only _main_ components, minor ones may be skipped)

## Screenshot

**User Game History:**
![User Game History](./screenshots/game_history.jpg "Screenshot of the user's game history page")

**In-Game Example:**
![In-Game Example](./screenshots/game.jpg "Screenshot of the game in progress")

## Users Credentials

- test1, test1
- test2, test2

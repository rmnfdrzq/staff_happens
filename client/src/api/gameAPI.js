import { CONFIG } from "../../config";

const API_BASE_URL = CONFIG.API_BASE_URL;

/**
 * Sends a request to the API to start a new game for the authenticated user.
 * This asynchronous function makes a POST request and expects a successful response
 * containing the new game's data.
 *
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server,
 * typically containing the details of the newly created game.
 * @throws {Error} If the request to start a new game fails, an error with a message
 * from the server or a generic "Failed to start new game" message is thrown.
 */
export const startNewGame = async () => {
  const response = await fetch(`${API_BASE_URL}/games/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to start new game");
  }
  return response.json();
};

/**
 * Sends a request to the API to retrieve the currently active game for the authenticated user.
 * This asynchronous function performs a GET request and expects a successful response
 * containing the active game's data.
 *
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server,
 * typically containing the details of the active game.
 * @throws {Error} If the request to fetch the active game fails (e.g.: network error,
 * server error), an error with a message from the server or a generic "Failed to fetch active game"
 * message is thrown.
 */
export const getActiveGame = async () => {
  const response = await fetch(`${API_BASE_URL}/games/active`, {
    credentials: "include",
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch active game.");
  }

  return response.json();
};

/**
 * Sends a request to the API to finish (delete from DB) a specific game.
 * This asynchronous function makes a GET request to the provided game ID endpoint.
 * It expects a successful response indicating the game has been finished.
 *
 * @param {number} gameId The ID of the game to be finished (deleted).
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server,
 * typically confirming the game's termination.
 * @throws {Error} If the request to finish the game fails (e.g.: game not found,
 * server error), an error with a message from the server or a generic "Failed to finish game"
 * message is thrown.
 */
export const deleteActiveGame = async (gameId) => {
  const response = await fetch(`/api/games/finish/${gameId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to finish game.");
  }
  return response.json();
};

/**
 * Sends a request to the API to retrieve detailed information about a specific game.
 * This function performs a GET request.
 * It expects a successful response containing all relevant data for that game,
 * including its status, cards, and other specifics.
 *
 * @param {number} gameId The ID of the game for which to fetch details.
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server,
 * typically containing the comprehensive details of the requested game.
 * @throws {Error} If the request to fetch game details fails (e.g.: game not found,
 * server error), an error with a message from the server or a generic "Failed to fetch game details"
 * message is thrown.
 */
export const getGameDetails = async (gameId) => {
  const response = await fetch(`/api/games/details/${gameId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch game details.");
  }
  return response.json();
};

/**
 * Sends a request to the API to play a round in an ongoing game.
 * This asynchronous function makes a POST request, sending the game ID,
 * the new card's ID, and the proposed position for the card.
 *
 * @param {number} gameId The ID of the game in which the round is being played.
 * @param {number|null} newCardId The ID of the card being played in this round, or null if only drawing a card.
 * @param {number} proposedPosition The chosen position for the new card within the existing sequence of cards.
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server,
 * containing the updated game state or the result of the round.
 * @throws {Error} If the request to play the round fails (e.g.: invalid game state,
 * server error), an error with a message from the server or a generic "Failed to play round"
 * message is thrown.
 */
export const playRound = async (gameId, newCardId, proposedPosition) => {
  const response = await fetch(`${API_BASE_URL}/games/play`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ gameId, newCardId, proposedPosition }),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to play round");
  }
  return response.json();
};

/**
 * Sends a request to the API to fetch a specified number of random cards.
 * This asynchronous function makes a POST request, optionally including a game ID
 * to ensure that the returned cards are unique to that game or suitable for a demo.
 *
 * @param {number} count The number of random cards to retrieve.
 * @param {number} [gameId] Optional. The ID of the current game. If provided,
 * the server might use this to prevent returning cards already in play for that game.
 * @returns {Promise<Object>} A Promise that resolves with the JSON response from the server,
 * typically an array of card objects.
 * @throws {Error} If the request to fetch random cards fails (e.g.: server error,
 * invalid count), an error with a message from the server or a generic "Failed to fetch random cards"
 * message is thrown.
 */
export const getRandomCards = async (count, gameId) => {
  const response = await fetch(`${API_BASE_URL}/cards/random`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ count, gameId }),
    credentials: "include",
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Failed to fetch random cards");
  }
  return response.json();
};
